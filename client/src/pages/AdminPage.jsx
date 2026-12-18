import { useEffect, useState } from 'react';
import {
  fetchAdminUsers,
  updateAdminUserStatus,
  fetchWorkerApprovals,
  updateWorkerApproval,
} from '../api/admin';
import { formatDate, personName, titleCase } from '../utils/format.js';

const PAGE_SIZE = 25;

function statusStyle(status) {
  if (status === 'active') return 'bg-green-50 text-green-700';
  if (status === 'pending') return 'bg-amber-50 text-amber-700';
  return 'bg-gray-100 text-gray-700';
}

export default function AdminPage() {
  const [filters, setFilters] = useState({ query: '', role: '', status: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [workerApprovals, setWorkerApprovals] = useState([]);
  const [approvalFilter, setApprovalFilter] = useState('PENDING');
  const [approvalBusyId, setApprovalBusyId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchWorkerApprovals({ status: approvalFilter, limit: 50 })
      .then((data) => {
        if (!controller.signal.aborted) setWorkerApprovals(data.workers || []);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError.message);
      });
    return () => controller.abort();
  }, [approvalFilter, notice]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadUsers() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchAdminUsers(
          { ...filters, page, limit: PAGE_SIZE },
          { signal: controller.signal }
        );
        if (!controller.signal.aborted) setResult(data);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(requestError.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadUsers();
    return () => controller.abort();
  }, [filters, page]);

  function applyFilters(event) {
    event.preventDefault();
    setPage(1);
    setFilters((current) => ({ ...current, query: search.trim() }));
  }

  async function changeStatus(user, status) {
    setBusyId(user.id);
    setError(null);
    setNotice(null);
    try {
      const updated = await updateAdminUserStatus(user.id, status);
      setResult((current) => current && ({
        ...current,
        users: current.users.map((entry) => (entry.id === updated.id ? { ...entry, ...updated } : entry)),
      }));
      setNotice(`${personName(updated.first_name, updated.last_name)} is now ${updated.status}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function changeWorkerApproval(worker, status) {
    if (!window.confirm(`Are you sure you want to mark this worker as ${status.toLowerCase()}?`)) return;
    setApprovalBusyId(worker.worker_profile_id);
    setError(null);
    setNotice(null);
    try {
      await updateWorkerApproval(worker.worker_profile_id, status);
      setWorkerApprovals((current) => current.filter((entry) => entry.worker_profile_id !== worker.worker_profile_id));
      setNotice(`${personName(worker.first_name, worker.last_name)} is now ${status.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setApprovalBusyId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil((result?.total || 0) / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Administration</p>
        <h1 className="mt-1 text-3xl font-bold text-gray-900">User management</h1>
        <p className="mt-2 text-gray-600">Review accounts and manage access to the Beautivo marketplace.</p>
      </div>

      {error ? <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div> : null}
      {notice ? <div role="status" className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">{notice}</div> : null}

      <form onSubmit={applyFilters} className="mb-6 grid gap-3 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_180px_180px_auto]">
        <label className="sr-only" htmlFor="admin-search">Search users</label>
        <input
          id="admin-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email, or business"
          maxLength={100}
          className="rounded-xl border border-gray-300 px-4 py-3"
        />
        <label className="sr-only" htmlFor="admin-role">Filter by role</label>
        <select
          id="admin-role"
          value={filters.role}
          onChange={(event) => { setPage(1); setFilters((current) => ({ ...current, role: event.target.value })); }}
          className="rounded-xl border border-gray-300 px-4 py-3"
        >
          <option value="">All roles</option>
          <option value="customer">Customers</option>
          <option value="worker">Professionals</option>
          <option value="admin">Admins</option>
        </select>
        <label className="sr-only" htmlFor="admin-status">Filter by status</label>
        <select
          id="admin-status"
          value={filters.status}
          onChange={(event) => { setPage(1); setFilters((current) => ({ ...current, status: event.target.value })); }}
          className="rounded-xl border border-gray-300 px-4 py-3"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </select>
        <button type="submit" className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700">
          Search
        </button>
      </form>

      <section className="mb-6 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm" aria-label="Worker approvals">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Worker approvals</h2>
          <select
            value={approvalFilter}
            onChange={(event) => setApprovalFilter(event.target.value)}
            className="rounded-xl border border-gray-300 px-3 py-2 text-sm"
            aria-label="Filter worker approvals"
          >
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        {workerApprovals.length ? (
          <div className="divide-y divide-gray-100">
            {workerApprovals.map((worker) => (
              <div key={worker.worker_profile_id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="font-medium text-gray-900">{personName(worker.first_name, worker.last_name)}</p>
                  <p className="text-sm text-gray-500">{worker.salon_name || worker.email}</p>
                </div>
                <div className="flex gap-2">
                  {worker.approval_status !== 'APPROVED' ? (
                    <button
                      type="button"
                      onClick={() => changeWorkerApproval(worker, 'APPROVED')}
                      disabled={approvalBusyId === worker.worker_profile_id}
                      className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      Approve
                    </button>
                  ) : null}
                  {worker.approval_status !== 'REJECTED' ? (
                    <button
                      type="button"
                      onClick={() => changeWorkerApproval(worker, 'REJECTED')}
                      disabled={approvalBusyId === worker.worker_profile_id}
                      className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        ) : <p className="p-5 text-sm text-gray-500">No {approvalFilter.toLowerCase()} worker applications.</p>}
      </section>

      <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm" aria-label="User accounts">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Accounts</h2>
          <p className="text-sm text-gray-500">{result?.total ?? 0} total</p>
        </div>
        {loading ? (
          <p className="p-6 text-sm text-gray-500" role="status">Loading accounts…</p>
        ) : result?.users?.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Account</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Business / location</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                    <th className="px-5 py-3 font-semibold"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {result.users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">{personName(user.first_name, user.last_name)}</p>
                        <p className="mt-0.5 text-gray-500">{user.email}</p>
                      </td>
                      <td className="px-5 py-4 text-gray-700">{titleCase(user.role)}</td>
                      <td className="px-5 py-4 text-gray-600">
                        {user.salon_name || user.location_city
                          ? [user.salon_name, user.location_city].filter(Boolean).join(' · ')
                          : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(user.status)}`}>
                          {titleCase(user.status)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-600">{formatDate(user.created_at)}</td>
                      <td className="px-5 py-4 text-right">
                        {user.role !== 'admin' && user.status !== 'suspended' ? (
                          <button
                            type="button"
                            onClick={() => changeStatus(user, 'suspended')}
                            disabled={busyId === user.id}
                            className="rounded-lg px-3 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            {busyId === user.id ? 'Saving…' : 'Suspend'}
                          </button>
                        ) : user.role !== 'admin' ? (
                          <button
                            type="button"
                            onClick={() => changeStatus(user, 'active')}
                            disabled={busyId === user.id}
                            className="rounded-lg px-3 py-2 font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-50"
                          >
                            {busyId === user.id ? 'Saving…' : 'Activate'}
                          </button>
                        ) : <span className="text-xs text-gray-400">Protected</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4">
              <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1}
                  className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={page >= totalPages}
                  className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : <p className="p-6 text-sm text-gray-500">No accounts match these filters.</p>}
      </section>
    </div>
  );
}
