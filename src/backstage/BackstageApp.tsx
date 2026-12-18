import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Columns2,
  Eye,
  EyeOff,
  FileHeart,
  Gift,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Menu,
  Plus,
  Redo2,
  Save,
  Send,
  Settings,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import '../styles/backstage.css';
import { createDefaultContent, DEFAULT_CONTENT } from '../data/defaultContent';
import {
  discardSavedDraft,
  fetchAvailableAssets,
  loadBackstageContent,
  publishSiteContent,
  saveDraftContent,
  type StorageMode,
} from '../services/contentStore';
import type { AssetFileInfo, SiteContent, SiteSection } from '../types/content';
import { LivePreviewPane } from './components/LivePreviewPane';
import { SectionEditor } from './editors/SectionEditor';
import { OpeningRevealEditor } from './editors/OpeningRevealEditor';
import { InteractiveMessagesEditor } from './editors/InteractiveMessagesEditor';
import { ImageManagerView } from './editors/ImageManagerView';
import { LetterEditorView } from './editors/LetterEditorView';
import { FinalPageEditor } from './editors/FinalPageEditor';
import { SettingsView } from './editors/SettingsView';

type ActiveView =
  | { kind: 'opening' }
  | { kind: 'section'; id: string }
  | { kind: 'letter' }
  | { kind: 'images' }
  | { kind: 'interactive' }
  | { kind: 'final' }
  | { kind: 'settings' };

interface ConfirmState {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export default function BackstageApp() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [publishedSnapshot, setPublishedSnapshot] = useState<string>(() =>
    JSON.stringify(DEFAULT_CONTENT)
  );
  const [storageMode, setStorageMode] = useState<StorageMode>('file');
  const [assets, setAssets] = useState<AssetFileInfo[]>([]);
  const [activeView, setActiveView] = useState<ActiveView>({ kind: 'opening' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [lastDraftLabel, setLastDraftLabel] = useState<string | null>(null);
  const [layoutMode, setLayoutMode] = useState<'split' | 'edit' | 'preview'>('split');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  // Undo / Redo stacks
  const [past, setPast] = useState<SiteContent[]>([]);
  const [future, setFuture] = useState<SiteContent[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const refreshAssets = useCallback(async () => {
    const res = await fetchAvailableAssets();
    setAssets(res.assets);
  }, []);

  useEffect(() => {
    document.title = 'The Backstage — Content Studio';
    let mounted = true;
    (async () => {
      const [loaded, assetRes] = await Promise.all([
        loadBackstageContent(),
        fetchAvailableAssets(),
      ]);
      if (!mounted) return;
      setStorageMode(loaded.mode);
      setPublishedSnapshot(JSON.stringify(loaded.published));
      setContent(loaded.draft ?? loaded.published);
      if (loaded.draft) {
        setLastDraftLabel('Loaded saved draft');
      }
      setAssets(assetRes.assets);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const isDirty = useMemo(
    () => JSON.stringify(content) !== publishedSnapshot,
    [content, publishedSnapshot]
  );

  // Commit helper with Undo history
  const updateContent = useCallback(
    (updater: (prev: SiteContent) => SiteContent) => {
      setContent((prev) => {
        const next = updater(prev);
        setPast((p) => [...p.slice(-39), prev]);
        setFuture([]);
        return next;
      });
    },
    []
  );

  const handleUndo = () => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [content, ...f.slice(0, 39)]);
    setContent(previous);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p.slice(-39), content]);
    setContent(next);
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      const res = await saveDraftContent(content, storageMode);
      const time = new Date(res.savedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      setLastDraftLabel(`Draft saved at ${time}`);
      notify('Draft saved');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save draft', true);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!content.reveal.headline.trim() || !content.finalPage.finalLine.trim()) {
      notify('Reveal heading and final closing line cannot be empty.', true);
      return;
    }
    setPublishing(true);
    try {
      const res = await publishSiteContent(content, storageMode);
      setPublishedSnapshot(JSON.stringify(res.content));
      setContent(res.content);
      setLastDraftLabel(null);
      notify(
        storageMode === 'file'
          ? 'Published to site-content.json — live site updated!'
          : 'Published to browser storage'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Publish failed', true);
    } finally {
      setPublishing(false);
    }
  };

  const handleDiscard = () => {
    setConfirmState({
      title: 'Discard unsaved changes?',
      body: 'This will revert the editor back to the last published version and remove any saved draft.',
      confirmLabel: 'Discard changes',
      onConfirm: async () => {
        await discardSavedDraft(storageMode);
        setContent(JSON.parse(publishedSnapshot) as SiteContent);
        setPast([]);
        setFuture([]);
        setLastDraftLabel(null);
        setConfirmState(null);
        notify('Reverted to last published version');
      },
    });
  };

  // Section operations
  const updateSection = (id: string, updated: SiteSection) => {
    updateContent((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? updated : s)),
    }));
  };

  const moveSection = (from: number, to: number) => {
    if (from === to || to < 0 || to >= content.sections.length) return;
    updateContent((prev) => {
      const copy = [...prev.sections];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return { ...prev, sections: copy };
    });
  };

  const addSection = () => {
    const newSec: SiteSection = {
      id: `section-${Date.now()}`,
      type: 'custom',
      name: 'New Section',
      enabled: true,
      themePreset: 'blush',
      layoutPreset: 'standard',
      accentColor: 'cherry',
      showFairyLights: false,
      showDecorations: true,
      kicker: 'A Little Extra',
      heading: 'A New Chapter for You',
      lead: 'A sweet subtitle goes right here.',
      blocks: [
        {
          id: `blk-${Date.now()}`,
          type: 'paragraph',
          text: 'Write anything you want to say to Kalyani here.',
        },
      ],
      images: [],
    };
    updateContent((prev) => ({ ...prev, sections: [...prev.sections, newSec] }));
    setActiveView({ kind: 'section', id: newSec.id });
    setMobileMenuOpen(false);
    notify('Added new section');
  };

  const duplicateSection = (sec: SiteSection) => {
    const copy: SiteSection = {
      ...JSON.parse(JSON.stringify(sec)),
      id: `${sec.type}-${Date.now()}`,
      name: `${sec.name} (Copy)`,
    };
    updateContent((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === sec.id);
      const next = [...prev.sections];
      next.splice(idx + 1, 0, copy);
      return { ...prev, sections: next };
    });
    setActiveView({ kind: 'section', id: copy.id });
    notify(`Duplicated "${sec.name}"`);
  };

  const deleteSection = (sec: SiteSection) => {
    setConfirmState({
      title: `Delete "${sec.name}"?`,
      body: 'This removes the section from the birthday story. You can also hide it with the eye icon instead. (Original images are never deleted.)',
      confirmLabel: 'Delete section',
      onConfirm: () => {
        updateContent((prev) => ({
          ...prev,
          sections: prev.sections.filter((s) => s.id !== sec.id),
        }));
        setActiveView({ kind: 'opening' });
        setConfirmState(null);
        notify(`Deleted "${sec.name}"`);
      },
    });
  };

  const letterSection =
    content.sections.find((s) => s.type === 'oneLastThing') ??
    content.sections.find((s) => s.letter);

  const activeSection =
    activeView.kind === 'section'
      ? content.sections.find((s) => s.id === activeView.id)
      : undefined;

  const focusSectionId =
    activeView.kind === 'section'
      ? activeView.id
      : activeView.kind === 'letter'
      ? letterSection?.id ?? null
      : activeView.kind === 'final'
      ? 'final-page'
      : activeView.kind === 'opening'
      ? 'birthday-reveal'
      : null;

  if (loading) {
    return (
      <div className="bs-loading">
        <span>Loading The Backstage…</span>
      </div>
    );
  }

  return (
    <div className="bs-app">
      {/* Top Studio Bar */}
      <header className="bs-topbar">
        <div className="bs-topbar__left">
          <button
            type="button"
            className="bs-icon-btn bs-mobile-only"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle sidebar"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div>
            <h1 className="bs-brand">THE BACKSTAGE</h1>
            <p className="bs-brand-sub">Everything that makes the birthday story.</p>
          </div>
          <span className={`bs-status-pill ${isDirty ? 'is-dirty' : 'is-clean'}`}>
            {isDirty ? 'Unsaved changes' : lastDraftLabel ? lastDraftLabel : 'All published'}
          </span>
        </div>

        <div className="bs-topbar__right">
          <div className="bs-btn-group bs-desktop-only">
            <button
              type="button"
              className="bs-icon-btn"
              onClick={handleUndo}
              disabled={past.length === 0}
              title="Undo"
              aria-label="Undo"
            >
              <Undo2 size={15} />
            </button>
            <button
              type="button"
              className="bs-icon-btn"
              onClick={handleRedo}
              disabled={future.length === 0}
              title="Redo"
              aria-label="Redo"
            >
              <Redo2 size={15} />
            </button>
          </div>

          <div className="bs-layout-switch bs-desktop-only">
            <button
              type="button"
              className={`bs-seg-btn ${layoutMode === 'edit' ? 'is-active' : ''}`}
              onClick={() => setLayoutMode('edit')}
            >
              Editor
            </button>
            <button
              type="button"
              className={`bs-seg-btn ${layoutMode === 'split' ? 'is-active' : ''}`}
              onClick={() => setLayoutMode('split')}
            >
              <Columns2 size={13} />
              <span>Split</span>
            </button>
            <button
              type="button"
              className={`bs-seg-btn ${layoutMode === 'preview' ? 'is-active' : ''}`}
              onClick={() => setLayoutMode('preview')}
            >
              Preview
            </button>
          </div>

          {isDirty && (
            <button
              type="button"
              className="bs-btn bs-btn--ghost"
              onClick={handleDiscard}
            >
              Discard
            </button>
          )}
          <button
            type="button"
            className="bs-btn bs-btn--ghost"
            onClick={handleSaveDraft}
            disabled={saving}
          >
            <Save size={14} />
            <span>{saving ? 'Saving…' : 'Save draft'}</span>
          </button>
          <button
            type="button"
            className="bs-btn bs-btn--primary"
            onClick={handlePublish}
            disabled={publishing}
          >
            <Send size={14} />
            <span>{publishing ? 'Publishing…' : 'Publish'}</span>
          </button>
        </div>
      </header>

      <div className={`bs-body is-${layoutMode}`}>
        {/* Sidebar Navigation */}
        <aside className={`bs-sidebar ${mobileMenuOpen ? 'is-open' : ''}`}>
          <div className="bs-nav-group">
            <span className="bs-nav-label">Experience</span>
            <button
              type="button"
              className={`bs-nav-item ${activeView.kind === 'opening' ? 'is-active' : ''}`}
              onClick={() => {
                setActiveView({ kind: 'opening' });
                setMobileMenuOpen(false);
              }}
            >
              <Sparkles size={15} />
              <span>Opening & Reveal</span>
            </button>
            <button
              type="button"
              className={`bs-nav-item ${activeView.kind === 'letter' ? 'is-active' : ''}`}
              onClick={() => {
                setActiveView({ kind: 'letter' });
                setMobileMenuOpen(false);
              }}
            >
              <FileHeart size={15} />
              <span>Birthday Letter</span>
            </button>
            <button
              type="button"
              className={`bs-nav-item ${activeView.kind === 'interactive' ? 'is-active' : ''}`}
              onClick={() => {
                setActiveView({ kind: 'interactive' });
                setMobileMenuOpen(false);
              }}
            >
              <Gift size={15} />
              <span>Interactive Messages</span>
            </button>
            <button
              type="button"
              className={`bs-nav-item ${activeView.kind === 'images' ? 'is-active' : ''}`}
              onClick={() => {
                setActiveView({ kind: 'images' });
                setMobileMenuOpen(false);
              }}
            >
              <ImageIcon size={15} />
              <span>Image Manager</span>
            </button>
            <button
              type="button"
              className={`bs-nav-item ${activeView.kind === 'final' ? 'is-active' : ''}`}
              onClick={() => {
                setActiveView({ kind: 'final' });
                setMobileMenuOpen(false);
              }}
            >
              <Check size={15} />
              <span>Final Page</span>
            </button>
            <button
              type="button"
              className={`bs-nav-item ${activeView.kind === 'settings' ? 'is-active' : ''}`}
              onClick={() => {
                setActiveView({ kind: 'settings' });
                setMobileMenuOpen(false);
              }}
            >
              <Settings size={15} />
              <span>Settings & Backup</span>
            </button>
          </div>

          <div className="bs-nav-group">
            <div className="bs-nav-label-row">
              <span className="bs-nav-label">
                <Layers size={12} /> Sections (drag to reorder)
              </span>
              <button
                type="button"
                className="bs-mini-add"
                onClick={addSection}
                title="Add new section"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="bs-section-list">
              {content.sections.map((sec, idx) => {
                const isSelected = activeView.kind === 'section' && activeView.id === sec.id;
                return (
                  <div
                    key={sec.id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverIndex(idx);
                    }}
                    onDragLeave={() => setDragOverIndex(null)}
                    onDrop={() => {
                      if (dragIndex !== null) moveSection(dragIndex, idx);
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    className={`bs-sec-row ${isSelected ? 'is-active' : ''} ${
                      !sec.enabled ? 'is-hidden' : ''
                    } ${dragOverIndex === idx ? 'is-drag-over' : ''}`}
                  >
                    <span className="bs-sec-grip" title="Drag to reorder">
                      <GripVertical size={13} />
                    </span>
                    <button
                      type="button"
                      className="bs-sec-title"
                      onClick={() => {
                        setActiveView({ kind: 'section', id: sec.id });
                        setMobileMenuOpen(false);
                      }}
                    >
                      {sec.name}
                    </button>
                    <div className="bs-sec-actions">
                      <button
                        type="button"
                        className="bs-tiny-btn"
                        title="Move up"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, idx - 1)}
                      >
                        <ArrowUp size={11} />
                      </button>
                      <button
                        type="button"
                        className="bs-tiny-btn"
                        title="Move down"
                        disabled={idx === content.sections.length - 1}
                        onClick={() => moveSection(idx, idx + 1)}
                      >
                        <ArrowDown size={11} />
                      </button>
                      <button
                        type="button"
                        className="bs-tiny-btn"
                        title={sec.enabled ? 'Hide section' : 'Show section'}
                        onClick={() =>
                          updateSection(sec.id, { ...sec, enabled: !sec.enabled })
                        }
                      >
                        {sec.enabled ? <Eye size={12} /> : <EyeOff size={12} />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button type="button" className="bs-btn bs-btn--ghost bs-add-sec-btn" onClick={addSection}>
              <Plus size={14} />
              <span>Add new section</span>
            </button>
          </div>
        </aside>

        {/* Main Editor Workspace */}
        {layoutMode !== 'preview' && (
          <main className="bs-workspace">
            {activeView.kind === 'opening' && (
              <OpeningRevealEditor
                opening={content.opening}
                reveal={content.reveal}
                assets={assets}
                onOpeningChange={(opening) => updateContent((p) => ({ ...p, opening }))}
                onRevealChange={(reveal) => updateContent((p) => ({ ...p, reveal }))}
              />
            )}

            {activeView.kind === 'section' && activeSection && (
              <SectionEditor
                section={activeSection}
                assets={assets}
                onChange={(updated) => updateSection(activeSection.id, updated)}
                onDuplicate={() => duplicateSection(activeSection)}
                onDelete={() => deleteSection(activeSection)}
              />
            )}

            {activeView.kind === 'letter' && letterSection && (
              <LetterEditorView
                section={letterSection}
                assets={assets}
                onChange={(updated) => updateSection(letterSection.id, updated)}
              />
            )}

            {activeView.kind === 'interactive' && (
              <InteractiveMessagesEditor
                sections={content.sections}
                onUpdateSection={updateSection}
              />
            )}

            {activeView.kind === 'images' && (
              <ImageManagerView
                assets={assets}
                content={content}
                storageMode={storageMode}
                onRefreshAssets={refreshAssets}
                onNotify={notify}
                onAssignToReveal={(asset) => {
                  updateContent((p) => ({
                    ...p,
                    reveal: {
                      ...p.reveal,
                      backgroundImageSrc: asset.src,
                      backgroundAlt: asset.filename,
                    },
                  }));
                  notify(`Set "${asset.filename}" as Birthday Reveal background`);
                }}
                onAssignToSection={(sectionId, asset) => {
                  const target = content.sections.find((s) => s.id === sectionId);
                  if (!target) return;
                  updateSection(sectionId, {
                    ...target,
                    images: [
                      ...target.images,
                      {
                        id: `img-${Date.now()}`,
                        src: asset.src,
                        alt: asset.filename.replace(/\.[^.]+$/, ''),
                        caption: '',
                        focalPoint: '50% 30%',
                      },
                    ],
                  });
                  notify(`Added "${asset.filename}" to "${target.name}"`);
                }}
              />
            )}

            {activeView.kind === 'final' && (
              <FinalPageEditor
                finalPage={content.finalPage}
                assets={assets}
                onChange={(finalPage) => updateContent((p) => ({ ...p, finalPage }))}
              />
            )}

            {activeView.kind === 'settings' && (
              <SettingsView
                content={content}
                storageMode={storageMode}
                onChange={(next) => updateContent(() => next)}
                onImportJson={(imported) => updateContent(() => imported)}
                onNotify={notify}
                onResetDefault={() =>
                  setConfirmState({
                    title: 'Reset everything to default?',
                    body: 'This replaces the editor content with the original Christmas Eve story. Click Publish afterward if you want the reset live.',
                    confirmLabel: 'Reset to default',
                    onConfirm: () => {
                      updateContent(() => createDefaultContent());
                      setConfirmState(null);
                      notify('Reset editor to default content');
                    },
                  })
                }
              />
            )}
          </main>
        )}

        {/* Real Live Split-Screen Preview */}
        {layoutMode !== 'edit' && (
          <LivePreviewPane content={content} focusSectionId={focusSectionId} />
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmState && (
        <div
          className="bs-modal-backdrop"
          onClick={() => setConfirmState(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="bs-modal bs-modal--sm" onClick={(e) => e.stopPropagation()}>
            <h3>{confirmState.title}</h3>
            <p className="bs-muted" style={{ margin: '0.75rem 0 1.4rem' }}>
              {confirmState.body}
            </p>
            <div className="bs-btn-group" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="bs-btn bs-btn--ghost"
                onClick={() => setConfirmState(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="bs-btn bs-btn--danger"
                onClick={confirmState.onConfirm}
              >
                <Trash2 size={14} />
                <span>{confirmState.confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`bs-toast ${toast.isError ? 'is-error' : ''}`} role="status">
          {toast.msg}
        </div>
      )}
    </div>
  );
}
