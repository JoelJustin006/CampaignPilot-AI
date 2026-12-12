"""Stage 5 Multimodal VLM CreativeProvider with structured provenance and safe fallback."""

from __future__ import annotations

import base64
import json
import mimetypes
import os
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

from creative.providers import (
    CreativeProvider,
    DeterministicMetadataProvider,
    ProviderCapabilities,
    ProviderResponse,
    detect_available_providers,
)

SUPPORTED_IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}
SUPPORTED_VIDEO_EXTS = {".mp4", ".mov", ".webm"}


def _encode_file_base64(path: Path, max_bytes: int = 12 * 1024 * 1024) -> tuple[str, str]:
    if not path.exists() or not path.is_file():
        raise FileNotFoundError(f"Media file not found: {path}")
    size = path.stat().st_size
    if size == 0:
        raise ValueError(f"Media file is empty (0 bytes): {path}")
    if size > max_bytes:
        raise ValueError(f"Media file exceeds {max_bytes} bytes limit: {path}")
    mime, _ = mimetypes.guess_type(str(path))
    if not mime:
        mime = "application/octet-stream"
    raw = path.read_bytes()
    return mime, base64.b64encode(raw).decode("ascii")


def _build_structured_prompt(
    *,
    ad_id: str,
    media_kind: str,
    ad_copy: Optional[str],
    cta: Optional[str],
    campaign_context: str,
    video_segment_summary: Optional[Dict[str, Any]],
) -> str:
    seg_info = json.dumps(video_segment_summary or {}, ensure_ascii=False)
    return (
        "You are a marketing creative analyst. Inspect the attached creative asset(s) and return ONLY valid JSON.\n"
        "Distinguish direct visual observations from interpretations.\n"
        f"ad_id: {ad_id}\n"
        f"media_kind: {media_kind}\n"
        f"ad_copy: {ad_copy or ''}\n"
        f"cta: {cta or ''}\n"
        f"campaign_context: {campaign_context}\n"
        f"video_segment_summary: {seg_info}\n\n"
        "Return JSON with exact keys:\n"
        "{\n"
        '  "interpretations": {\n'
        '    "main_subject": "...",\n'
        '    "visible_product": "...",\n'
        '    "visible_offer": "...",\n'
        '    "cta_prominence": "...",\n'
        '    "branding_elements": ["..."],\n'
        '    "brief_alignment": "aligned | partial | mismatch",\n'
        '    "video_timestamps": [{"start_ms": 0, "end_ms": 3000, "observation": "..."}],\n'
        '    "strengths": ["..."],\n'
        '    "weaknesses": ["..."]\n'
        "  },\n"
        '  "hypotheses": ["..."],\n'
        '  "confidence": "high | medium | low",\n'
        '  "uncertainty_notes": ["..."]\n'
        "}"
    )


class GeminiVisionProvider(CreativeProvider):
    """Calls Gemini multimodal API via stdlib urllib when GEMINI_API_KEY / GOOGLE_API_KEY is set."""

    def __init__(self, api_key: str, model: str = "gemini-2.5-flash") -> None:
        self._api_key = api_key
        self._model = model

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_name="gemini",
            model_name=self._model,
            supports_text=True,
            supports_images=True,
            supports_video=True,
            available=bool(self._api_key),
            reason="Gemini multimodal API configured." if self._api_key else "No Gemini API key.",
        )

    def analyze(
        self,
        *,
        ad_id: str,
        media_kind: str,
        ad_copy: Optional[str],
        cta: Optional[str],
        asset_paths: Sequence[str],
        campaign_context: str,
        video_segment_summary: Optional[Dict[str, Any]] = None,
    ) -> ProviderResponse:
        parts: List[Dict[str, Any]] = [
            {
                "text": _build_structured_prompt(
                    ad_id=ad_id,
                    media_kind=media_kind,
                    ad_copy=ad_copy,
                    cta=cta,
                    campaign_context=campaign_context,
                    video_segment_summary=video_segment_summary,
                )
            }
        ]
        inspected_files: List[str] = []
        for raw_path in asset_paths:
            p = Path(raw_path)
            ext = p.suffix.lower()
            if ext not in SUPPORTED_IMAGE_EXTS and ext not in SUPPORTED_VIDEO_EXTS:
                continue
            try:
                mime, b64 = _encode_file_base64(p)
                parts.append({"inline_data": {"mime_type": mime, "data": b64}})
                inspected_files.append(str(p))
            except Exception as exc:
                return ProviderResponse(
                    ok=False,
                    status="failed",
                    interpretations={},
                    hypotheses=[],
                    confidence="unavailable",
                    uncertainty_notes=[f"Unreadable media asset: {p.name}"],
                    error_detail=str(exc),
                )

        if asset_paths and not inspected_files:
            return ProviderResponse(
                ok=True,
                status="metadata_only",
                interpretations={"main_subject": ad_copy[:120] if ad_copy else None},
                hypotheses=[],
                confidence="low",
                uncertainty_notes=["No supported image/video files could be attached for visual inspection."],
            )

        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/{self._model}:generateContent"
            f"?key={self._api_key}"
        )
        payload = {
            "contents": [{"parts": parts}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.1},
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            text = body["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(text)
            if not isinstance(parsed, dict) or "interpretations" not in parsed:
                raise ValueError("Missing 'interpretations' in VLM JSON response.")
            usage = body.get("usageMetadata", {})
            return ProviderResponse(
                ok=True,
                status="completed",
                interpretations=parsed["interpretations"],
                hypotheses=parsed.get("hypotheses", []),
                confidence=parsed.get("confidence", "medium"),
                uncertainty_notes=parsed.get("uncertainty_notes", []),
                input_tokens=usage.get("promptTokenCount"),
                output_tokens=usage.get("candidatesTokenCount"),
            )
        except Exception as exc:
            return ProviderResponse(
                ok=False,
                status="failed",
                interpretations={},
                hypotheses=[],
                confidence="unavailable",
                uncertainty_notes=["Gemini VLM request failed or returned malformed JSON."],
                error_detail=str(exc),
            )


class OpenAIVisionProvider(CreativeProvider):
    """Calls OpenAI Vision API via stdlib urllib when OPENAI_API_KEY is set."""

    def __init__(self, api_key: str, model: str = "gpt-4o-mini") -> None:
        self._api_key = api_key
        self._model = model

    def capabilities(self) -> ProviderCapabilities:
        return ProviderCapabilities(
            provider_name="openai",
            model_name=self._model,
            supports_text=True,
            supports_images=True,
            supports_video=False,
            available=bool(self._api_key),
            reason="OpenAI Vision API configured." if self._api_key else "No OpenAI API key.",
        )

    def analyze(
        self,
        *,
        ad_id: str,
        media_kind: str,
        ad_copy: Optional[str],
        cta: Optional[str],
        asset_paths: Sequence[str],
        campaign_context: str,
        video_segment_summary: Optional[Dict[str, Any]] = None,
    ) -> ProviderResponse:
        if media_kind == "video":
            # OpenAI Chat Completions does not accept raw .mp4 directly without frame extraction
            return DeterministicMetadataProvider().analyze(
                ad_id=ad_id,
                media_kind=media_kind,
                ad_copy=ad_copy,
                cta=cta,
                asset_paths=asset_paths,
                campaign_context=campaign_context,
                video_segment_summary=video_segment_summary,
            )

        content: List[Dict[str, Any]] = [
            {
                "type": "text",
                "text": _build_structured_prompt(
                    ad_id=ad_id,
                    media_kind=media_kind,
                    ad_copy=ad_copy,
                    cta=cta,
                    campaign_context=campaign_context,
                    video_segment_summary=video_segment_summary,
                ),
            }
        ]
        for raw_path in asset_paths:
            p = Path(raw_path)
            if p.suffix.lower() not in SUPPORTED_IMAGE_EXTS:
                continue
            try:
                mime, b64 = _encode_file_base64(p)
                content.append({"type": "image_url", "image_url": {"url": f"data:{mime};base64,{b64}"}})
            except Exception as exc:
                return ProviderResponse(
                    ok=False,
                    status="failed",
                    interpretations={},
                    hypotheses=[],
                    confidence="unavailable",
                    uncertainty_notes=[f"Unreadable image asset: {p.name}"],
                    error_detail=str(exc),
                )

        payload = {
            "model": self._model,
            "messages": [{"role": "user", "content": content}],
            "response_format": {"type": "json_object"},
            "temperature": 0.1,
        }
        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self._api_key}",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            text = body["choices"][0]["message"]["content"]
            parsed = json.loads(text)
            if not isinstance(parsed, dict) or "interpretations" not in parsed:
                raise ValueError("Missing 'interpretations' in OpenAI JSON response.")
            usage = body.get("usage", {})
            return ProviderResponse(
                ok=True,
                status="completed",
                interpretations=parsed["interpretations"],
                hypotheses=parsed.get("hypotheses", []),
                confidence=parsed.get("confidence", "medium"),
                uncertainty_notes=parsed.get("uncertainty_notes", []),
                input_tokens=usage.get("prompt_tokens"),
                output_tokens=usage.get("completion_tokens"),
            )
        except Exception as exc:
            return ProviderResponse(
                ok=False,
                status="failed",
                interpretations={},
                hypotheses=[],
                confidence="unavailable",
                uncertainty_notes=["OpenAI Vision request failed or returned malformed JSON."],
                error_detail=str(exc),
            )


def select_creative_provider() -> CreativeProvider:
    """Select the highest-capability configured CreativeProvider, falling back safely."""
    preferred = os.environ.get("VLM_PROVIDER", "").strip().lower()
    gemini_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    openai_key = os.environ.get("OPENAI_API_KEY")
    model_override = os.environ.get("VLM_MODEL", "").strip()

    if preferred == "gemini" and gemini_key:
        return GeminiVisionProvider(gemini_key, model_override or "gemini-2.5-flash")
    if preferred == "openai" and openai_key:
        return OpenAIVisionProvider(openai_key, model_override or "gpt-4o-mini")
    if not preferred:
        if gemini_key:
            return GeminiVisionProvider(gemini_key, model_override or "gemini-2.5-flash")
        if openai_key:
            return OpenAIVisionProvider(openai_key, model_override or "gpt-4o-mini")

    return DeterministicMetadataProvider()


def get_provider_status_summary() -> Dict[str, Any]:
    """Return safe, secret-free summary of all creative/VLM providers."""
    active = select_creative_provider()
    caps = active.capabilities()
    return {
        "active_provider": {
            "name": caps.provider_name,
            "model": caps.model_name,
            "supports_text": caps.supports_text,
            "supports_images": caps.supports_images,
            "supports_video": caps.supports_video,
            "available": caps.available,
            "reason": caps.reason,
        },
        "detected": [
            {
                "name": c.provider_name,
                "model": c.model_name,
                "supports_images": c.supports_images,
                "supports_video": c.supports_video,
                "available": c.available,
                "reason": c.reason,
            }
            for c in detect_available_providers()
        ],
    }
