import { useState, useEffect } from 'react';
import { Star, Search, X, Trash2, ThumbsUp } from 'lucide-react';
import api from '../../lib/api';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const { data } = await api.get('/admin/reviews');
      setReviews(data.data?.reviews || []);
    } catch (err) {
      console.error('Error fetching reviews:', err);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      fetchReviews();
    } catch (err) {
      console.error('Error deleting review:', err);
    }
  };

  const filtered = reviews.filter(r =>
    r.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.user?.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="admin-loading-pulse">
        <div className="admin-skeleton-card" style={{ height: 300 }} />
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Product Reviews</h1>
          <p className="admin-page-subtitle">{reviews.length} reviews</p>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search by product or customer..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="admin-search-clear" onClick={() => setSearch('')}>
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Customer</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(review => (
                <tr key={review._id}>
                  <td><span className="admin-cell-title">{review.product?.name || '—'}</span></td>
                  <td className="admin-cell-muted">{review.user?.name || 'Anonymous'}</td>
                  <td>
                    <span className="admin-rating">
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                      {review.rating}
                    </span>
                  </td>
                  <td className="admin-cell-muted" style={{ maxWidth: 250 }}>
                    <span className="admin-truncate">{review.comment || '—'}</span>
                  </td>
                  <td className="admin-cell-muted">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </td>
                  <td className="text-right">
                    <button
                      className="admin-icon-btn admin-icon-btn-danger"
                      onClick={() => handleDelete(review._id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={6} className="admin-empty-cell">No reviews found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
