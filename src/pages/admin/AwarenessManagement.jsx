import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { ARTICLE_CATEGORIES } from '../../data/sampleData.js';
import {
  deleteAwarenessArticle,
  getAwarenessArticles,
  resetAwarenessArticles,
  saveAwarenessArticle,
  togglePublishArticle,
} from '../../utils/storage.js';

const EMPTY_FORM = {
  id: '',
  title: '',
  category: ARTICLE_CATEGORIES[0],
  badge: 'Awareness Guide',
  whatItIs: '',
  howItWorks: '',
  warningSignsText: '',
  protectionText: '',
  published: true,
};

export default function AwarenessManagement({ historyVersion, onContentChanged }) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editingForm, setEditingForm] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);

  const articles = useMemo(() => {
    void historyVersion;
    return getAwarenessArticles({ publishedOnly: false });
  }, [historyVersion]);

  const categories = useMemo(() => {
    const set = new Set([...ARTICLE_CATEGORIES, ...articles.map((a) => a.category).filter(Boolean)]);
    return ['All', ...Array.from(set)];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    if (categoryFilter === 'All') return articles;
    return articles.filter((a) => a.category === categoryFilter);
  }, [articles, categoryFilter]);

  const openNewForm = () => {
    setError('');
    setEditingForm({ ...EMPTY_FORM });
  };

  const openEditForm = (art) => {
    setError('');
    setEditingForm({
      id: art.id,
      title: art.title,
      category: art.category || ARTICLE_CATEGORIES[0],
      badge: art.badge || 'Awareness Guide',
      whatItIs: art.whatItIs || '',
      howItWorks: art.howItWorks || '',
      warningSignsText: (art.warningSigns || []).join('\n'),
      protectionText: (art.protection || []).join('\n'),
      published: art.published !== false,
    });
  };

  const handleSaveArticle = (e) => {
    e.preventDefault();
    setError('');
    if (!editingForm.title.trim() || !editingForm.whatItIs.trim() || !editingForm.howItWorks.trim()) {
      setError('Title, "What It Is", and "How It Works" are required fields.');
      return;
    }

    const warningSigns = editingForm.warningSignsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const protection = editingForm.protectionText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    saveAwarenessArticle({
      id: editingForm.id || undefined,
      title: editingForm.title,
      category: editingForm.category,
      badge: editingForm.badge,
      whatItIs: editingForm.whatItIs,
      howItWorks: editingForm.howItWorks,
      warningSigns,
      protection,
      published: editingForm.published,
    });

    setNotice(
      editingForm.id
        ? `Updated awareness article "${editingForm.title}".`
        : `Added new awareness article "${editingForm.title}".`
    );
    setEditingForm(null);
    onContentChanged();
  };

  const handleTogglePublish = (art) => {
    togglePublishArticle(art.id);
    setNotice(
      art.published !== false
        ? `Unpublished "${art.title}" from User Safety Centre.`
        : `Published "${art.title}" to User Safety Centre.`
    );
    onContentChanged();
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteAwarenessArticle(deleteTarget.id);
    setNotice(`Deleted article "${deleteTarget.title}".`);
    setDeleteTarget(null);
    onContentChanged();
  };

  const handleResetConfirm = () => {
    resetAwarenessArticles();
    setShowResetModal(false);
    setNotice('Restored default Safety Centre awareness articles.');
    onContentChanged();
  };

  return (
    <div className="stack-lg">
      {notice && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{notice}</span>
        </div>
      )}

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Awareness Content Management ({articles.length})</h2>
            <p className="card-subtitle">
              Add, edit, publish/unpublish, or remove educational guides shown in the User Safety
              Centre.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowResetModal(true)}
            >
              <RotateCcw size={14} />
              <span>Restore Defaults</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={openNewForm}>
              <Plus size={15} />
              <span>Add Article</span>
            </button>
          </div>
        </div>

        <div className="tab-group" role="tablist" aria-label="Filter awareness categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={categoryFilter === cat}
              className={`tab-btn ${categoryFilter === cat ? 'active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {filteredArticles.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <h4>No awareness articles in this category</h4>
            <p>Click "Add Article" to publish educational scam guidance.</p>
          </div>
        </div>
      ) : (
        <div className="stack-md">
          {filteredArticles.map((art) => {
            const isPublished = art.published !== false;
            return (
              <article className="card" key={art.id}>
                <div className="indicator-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700 }}>{art.title}</h3>
                    <span className="weight-pill">{art.category}</span>
                    <span className="awareness-badge">{art.badge}</span>
                  </div>
                  <span className={`risk-badge ${isPublished ? 'low' : 'suspicious'}`}>
                    {isPublished ? 'Published' : 'Unpublished (Draft)'}
                  </span>
                </div>

                <p style={{ margin: '8px 0 10px', fontSize: '13px', color: '#334155' }}>
                  {art.whatItIs}
                </p>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEditForm(art)}
                  >
                    <Edit3 size={14} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleTogglePublish(art)}
                  >
                    {isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{isPublished ? 'Unpublish' : 'Publish'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => setDeleteTarget(art)}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editingForm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="article-modal-title">
          <div className="modal-card wide">
            <div className="modal-header">
              <h3 id="article-modal-title" className="modal-title">
                {editingForm.id ? 'Edit Awareness Article' : 'Add Awareness Article'}
              </h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setEditingForm(null)}
                aria-label="Close article editor"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="stack-md">
              <div className="form-grid">
                <div>
                  <label htmlFor="art-title" className="field-label">
                    Article Title <span className="required-star">*</span>
                  </label>
                  <input
                    id="art-title"
                    type="text"
                    className="input"
                    value={editingForm.title}
                    onChange={(e) => setEditingForm({ ...editingForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="art-category" className="field-label">
                    Category
                  </label>
                  <select
                    id="art-category"
                    className="select"
                    value={editingForm.category}
                    onChange={(e) => setEditingForm({ ...editingForm, category: e.target.value })}
                  >
                    {ARTICLE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div>
                  <label htmlFor="art-badge" className="field-label">
                    Tag / Badge Label
                  </label>
                  <input
                    id="art-badge"
                    type="text"
                    className="input"
                    value={editingForm.badge}
                    onChange={(e) => setEditingForm({ ...editingForm, badge: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '24px' }}>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={editingForm.published}
                      onChange={(e) =>
                        setEditingForm({ ...editingForm, published: e.target.checked })
                      }
                    />
                    <span className="switch-slider" />
                  </label>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                    Publish immediately to Safety Centre
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="art-what" className="field-label">
                  What It Is <span className="required-star">*</span>
                </label>
                <textarea
                  id="art-what"
                  className="textarea"
                  style={{ minHeight: '72px' }}
                  value={editingForm.whatItIs}
                  onChange={(e) => setEditingForm({ ...editingForm, whatItIs: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="art-how" className="field-label">
                  How It Works <span className="required-star">*</span>
                </label>
                <textarea
                  id="art-how"
                  className="textarea"
                  style={{ minHeight: '72px' }}
                  value={editingForm.howItWorks}
                  onChange={(e) => setEditingForm({ ...editingForm, howItWorks: e.target.value })}
                />
              </div>

              <div className="form-grid">
                <div>
                  <label htmlFor="art-signs" className="field-label">
                    Warning Signs (one per line)
                  </label>
                  <textarea
                    id="art-signs"
                    className="textarea"
                    style={{ minHeight: '90px' }}
                    value={editingForm.warningSignsText}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, warningSignsText: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label htmlFor="art-protect" className="field-label">
                    How to Protect Yourself (one per line)
                  </label>
                  <textarea
                    id="art-protect"
                    className="textarea"
                    style={{ minHeight: '90px' }}
                    value={editingForm.protectionText}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, protectionText: e.target.value })
                    }
                  />
                </div>
              </div>

              {error && (
                <div className="alert alert-error" role="alert">
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{error}</span>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingForm(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Awareness Article?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This removes it from the Safety Centre.`
            : ''
        }
        confirmLabel="Delete Article"
        confirmTone="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        isOpen={showResetModal}
        title="Restore Default Awareness Articles?"
        message="This resets the educational article library to the built-in ScamShield topics."
        confirmLabel="Restore Defaults"
        confirmTone="danger"
        onConfirm={handleResetConfirm}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
}
