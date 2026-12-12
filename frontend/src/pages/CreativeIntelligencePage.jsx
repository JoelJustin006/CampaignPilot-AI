import { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { LiveContextBanner } from '../components/common/LiveContextBanner';
import { FilterPills } from '../components/ui/FilterPills';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { useLiveQuery } from '../hooks/useLiveData';
import { fetchCreatives } from '../services/campaignDataService';

export function CreativeIntelligencePage() {
  const { data, loading, error } = useLiveQuery(fetchCreatives);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const creatives = data?.creatives || [];
  const provider = data?.provider || {};

  const filtered = useMemo(() => {
    if (filter === 'All') return creatives;
    return creatives.filter((c) => c.media_type === filter || c.inspection_status === filter);
  }, [creatives, filter]);

  const counts = useMemo(() => {
    const img = creatives.filter((c) => c.media_type === 'image').length;
    const vid = creatives.filter((c) => c.media_type === 'video').length;
    const txt = creatives.filter((c) => c.media_type === 'text_only').length;
    const vis = creatives.filter((c) => c.inspection_status === 'visually_inspected').length;
    return { img, vid, txt, vis };
  }, [creatives]);

  return (
    <AppShell breadcrumbs={[{ label: 'Creative Intelligence' }]}>
      <PageContainer
        title="Creative Intelligence"
        subtitle="Actual creative inventory from ads.sqlite, local media files, video segment metrics, and persisted agent recommendations."
      >
        <LiveContextBanner provenance={`${provider.name || 'deterministic_local'} (${provider.visual_inspection_active ? 'Visual VLM active' : 'Metadata-only fallback'})`} />

        {error && (
          <div className="mb-4 rounded-md border border-destructive/30 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Total Ads (ads.sqlite)</div>
                <div className="mt-1 font-heading text-[24px] font-bold tabular-nums">{creatives.length}</div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Images / Videos</div>
                <div className="mt-1 font-heading text-[24px] font-bold tabular-nums">
                  {counts.img} / {counts.vid}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Text-Only Ads</div>
                <div className="mt-1 font-heading text-[24px] font-bold tabular-nums">{counts.txt}</div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 shadow-card">
                <div className="text-[12px] text-muted-foreground">Visually Inspected (VLM)</div>
                <div className="mt-1 font-heading text-[24px] font-bold tabular-nums">{counts.vis}</div>
              </div>
            </div>

            <div className="mt-4">
              <FilterPills
                value={filter}
                onChange={setFilter}
                options={[
                  { label: 'All', value: 'All', count: creatives.length },
                  { label: 'Image', value: 'image', count: counts.img },
                  { label: 'Video', value: 'video', count: counts.vid },
                  { label: 'Text only', value: 'text_only', count: counts.txt },
                ]}
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.slice(0, 60).map((cr) => (
                <button
                  key={cr.ad_id}
                  type="button"
                  onClick={() => setSelected(cr)}
                  className="rounded-lg border border-border bg-card p-3 text-left shadow-card transition-shadow hover:shadow-lift"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-semibold text-primary">
                      {cr.ad_id} · {cr.brand}
                    </span>
                    <StatusBadge
                      status={
                        cr.inspection_status === 'visually_inspected'
                          ? 'Completed'
                          : cr.inspection_status === 'metadata_only'
                          ? 'Learning'
                          : 'Paused'
                      }
                    />
                  </div>

                  {cr.media_url && cr.media_type === 'image' && (
                    <img
                      src={cr.media_url}
                      alt={cr.ad_id}
                      className="mt-2.5 h-32 w-full rounded-md object-cover border border-border"
                      loading="lazy"
                    />
                  )}
                  {cr.media_url && cr.media_type === 'video' && (
                    <div className="mt-2.5 flex h-32 items-center justify-center rounded-md border border-border bg-muted/50 text-[12px] text-muted-foreground">
                      Video asset: {cr.media_path.split('/').pop()}
                    </div>
                  )}

                  <div className="mt-2.5 text-[12.5px] font-medium text-foreground line-clamp-2">
                    {cr.ad_copy || 'No ad copy recorded'}
                  </div>
                  <div className="mt-1 text-[11px] text-muted-foreground">
                    {cr.campaign_id} · {cr.media_type} · {cr.inspection_status}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        <ModalDialog
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={selected ? `${selected.ad_id} (${selected.brand})` : ''}
          subtitle={selected ? `${selected.campaign_id} · ${selected.media_type} · ${selected.inspection_status}` : ''}
          maxWidth="max-w-xl"
          footer={
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-md border border-border px-3.5 py-1.5 text-[13px] font-medium"
            >
              Close
            </button>
          }
        >
          {selected && (
            <div className="space-y-4 text-[12.5px]">
              {selected.media_url && selected.media_type === 'image' && (
                <img src={selected.media_url} alt={selected.ad_id} className="max-h-64 w-full rounded-md object-contain border border-border" />
              )}
              {selected.media_url && selected.media_type === 'video' && (
                <video src={selected.media_url} controls className="max-h-64 w-full rounded-md border border-border" />
              )}
              <div>
                <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">AD COPY &amp; CTA</div>
                <p className="mt-1 text-foreground">{selected.ad_copy || 'None'}</p>
                <p className="mt-1 text-muted-foreground">CTA: {selected.cta || 'None'}</p>
              </div>
              {selected.video_segments?.length > 0 && (
                <div>
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                    VIDEO SEGMENT METRICS (video_segment_metrics.sqlite)
                  </div>
                  <div className="mt-1 space-y-1">
                    {selected.video_segments.map((s) => (
                      <div key={s.segment_report_id} className="flex justify-between rounded border border-border px-2.5 py-1.5 font-mono text-[11px]">
                        <span>{s.segment_start_ms}–{s.segment_end_ms}ms</span>
                        <span>CTA clicks: {s.cta_clicks}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selected.agent_recommendations?.length > 0 && (
                <div>
                  <div className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                    PERSISTED AGENT RECOMMENDATIONS
                  </div>
                  <div className="mt-1 space-y-1.5">
                    {selected.agent_recommendations.map((r, i) => (
                      <div key={i} className="rounded border border-border bg-muted/40 p-2.5">
                        <div className="font-semibold">{r.case_id} · {r.element}</div>
                        <div className="text-muted-foreground">{r.proposed_change}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </ModalDialog>
      </PageContainer>
    </AppShell>
  );
}
