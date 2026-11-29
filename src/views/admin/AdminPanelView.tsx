import React, { useState, useEffect } from 'react';
import {
  Shield,
  LayoutDashboard,
  Trophy,
  Clock,
  CreditCard,
  FileText,
  Home,
  Menu,
  HelpCircle,
  Bell,
  Image as ImageIcon,
  Settings,
  Users,
  CheckCircle2,
  Plus,
  Edit,
  Trash2,
  Eye,
  RotateCcw,
  ExternalLink,
  MessageSquare,
  Key,
  Upload,
  QrCode,
  Ban,
  UserCheck,
  User,
  Share2,
  Send,
  Trash,
  ArrowLeft,
  Search,
  Award,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../../context/AuthContext.js';
import { apiRequest, formatINR, formatISTDateTime } from '../../lib/api.js';
import { normalizeImageUrl, DEFAULT_MATCH_BANNER, DEFAULT_PLAYER_AVATAR, getSafeImageUrl } from '../../lib/assets.js';
import { compressImageDataUrl } from '../../lib/firebase.js';
import { SpringActionButton, type SaveStatus } from '../../components/SpringActionButton.js';

interface AdminPanelViewProps {
  onNavigate: (view: string, params?: any) => void;
  onOpenAuth?: (mode?: 'login' | 'register' | 'admin_login') => void;
}

type PrimaryTab = 'overview' | 'users' | 'payments' | 'matches' | 'more';
type MatchSubTab = 'tournaments' | 'rooms' | 'results';
type MoreSubTab = 'settings' | 'tickets' | 'cms' | 'menus_home' | 'faqs_alerts' | 'media_logs';

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({ onNavigate, onOpenAuth }) => {
  const { user, isLoading, isAuthReady } = useAuth();
  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>('overview');
  const [matchSubTab, setMatchSubTab] = useState<MatchSubTab>('tournaments');
  const [moreSubTab, setMoreSubTab] = useState<MoreSubTab>('settings');

  // Dashboard Stats
  const [stats, setStats] = useState<any>({});
  const [loadingStats, setLoadingStats] = useState(false);

  // Tournaments Admin
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [editingTournament, setEditingTournament] = useState<any>(null);
  const [showTournamentModal, setShowTournamentModal] = useState(false);

  // Room Management
  const [selectedTournamentForRoom, setSelectedTournamentForRoom] = useState<any>(null);
  const [roomIdInput, setRoomIdInput] = useState('');
  const [roomPassInput, setRoomPassInput] = useState('');
  const [roomOpenTime, setRoomOpenTime] = useState('');
  const [roomMatchTime, setRoomMatchTime] = useState('');
  const [roomCloseTime, setRoomCloseTime] = useState('');
  const [roomStatus, setRoomStatus] = useState('scheduled');
  const [roomMessage, setRoomMessage] = useState<string | null>(null);
  const [rescheduleReason, setRescheduleReason] = useState('');

  // Payments Verification
  const [payments, setPayments] = useState<any[]>([]);
  const [paymentFilter, setPaymentFilter] = useState('pending');
  const [viewingScreenshot, setViewingScreenshot] = useState<string | null>(null);
  const [rejectModalPayment, setRejectModalPayment] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Results Entry
  const [selectedTournamentForResults, setSelectedTournamentForResults] = useState<any>(null);
  const [resultsEntries, setResultsEntries] = useState<any[]>([]);
  const [resultsTabParticipants, setResultsTabParticipants] = useState<any[]>([]);

  // Per-Match Inspector & Rank Assignment
  const [inspectedMatch, setInspectedMatch] = useState<any>(null);
  const [matchParticipants, setMatchParticipants] = useState<any[]>([]);
  const [matchSummary, setMatchSummary] = useState<any>(null);
  const [loadingMatchDetails, setLoadingMatchDetails] = useState(false);
  const [matchInspectorTab, setMatchInspectorTab] = useState<'players' | 'ranks'>('players');
  const [participantSearch, setParticipantSearch] = useState('');
  const [participantStatusFilter, setParticipantStatusFilter] = useState<'all' | 'approved' | 'pending' | 'unpaid' | 'rejected'>('all');
  const [cancellingRegId, setCancellingRegId] = useState<string | null>(null);
  const [confirmCancelRegId, setConfirmCancelRegId] = useState<string | null>(null);
  const [inspectorResultsEntries, setInspectorResultsEntries] = useState<any[]>([]);
  const [inspectorResultsSaveStatus, setInspectorResultsSaveStatus] = useState<SaveStatus>('idle');
  const [inspectorMatchStatus, setInspectorMatchStatus] = useState<string>('Completed');

  // CMS Pages
  const [pages, setPages] = useState<any[]>([]);
  const [editingPage, setEditingPage] = useState<any>(null);
  const [showPageModal, setShowPageModal] = useState(false);
  const [pageVersions, setPageVersions] = useState<any[]>([]);
  const [showVersionsDrawer, setShowVersionsDrawer] = useState(false);

  // Homepage Builder
  const [sections, setSections] = useState<any[]>([]);

  // Navigation Items
  const [navItems, setNavItems] = useState<any[]>([]);
  const [newNavLabel, setNewNavLabel] = useState('');
  const [newNavUrl, setNewNavUrl] = useState('');
  const [newNavFooter, setNewNavFooter] = useState(false);

  // FAQs
  const [faqs, setFaqs] = useState<any[]>([]);
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');
  const [newFaqCat, setNewFaqCat] = useState('General');

  // Announcements & Broadcast Notifications
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');
  const [newAnnType, setNewAnnType] = useState('info');
  const [annNotifyAll, setAnnNotifyAll] = useState(true);

  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState('system');
  const [notifSending, setNotifSending] = useState(false);
  const [notifStatusMsg, setNotifStatusMsg] = useState<string | null>(null);

  // Media Library
  const [mediaItems, setMediaItems] = useState<any[]>([]);
  const [mediaUploadUrl, setMediaUploadUrl] = useState('');
  const [mediaName, setMediaName] = useState('');

  // Global Settings & Save Statuses
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsSaveStatus, setSettingsSaveStatus] = useState<SaveStatus>('idle');
  const [roomSaveStatus, setRoomSaveStatus] = useState<SaveStatus>('idle');
  const [resultsSaveStatus, setResultsSaveStatus] = useState<SaveStatus>('idle');
  const [pageSaveStatus, setPageSaveStatus] = useState<SaveStatus>('idle');
  const [tournamentSaveStatus, setTournamentSaveStatus] = useState<SaveStatus>('idle');
  const [rejectSaveStatus, setRejectSaveStatus] = useState<SaveStatus>('idle');

  // Users Admin
  const [usersList, setUsersList] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'active' | 'blocked' | 'staff'>('all');

  // Support Tickets
  const [adminTickets, setAdminTickets] = useState<any[]>([]);
  const [ticketReplyText, setTicketReplyText] = useState('');
  const [activeAdminTicket, setActiveAdminTicket] = useState<any>(null);
  const [ticketReplies, setTicketReplies] = useState<any[]>([]);

  // Activity Logs
  const [activityLogs, setActivityLogs] = useState<any[]>([]);

  // Role permissions
  const role = user?.role || 'user';
  const isSuperAdmin = role === 'super_admin';
  const canTournaments = isSuperAdmin || role === 'tournament_manager';
  const canPayments = isSuperAdmin || role === 'payment_manager';
  const canContent = isSuperAdmin || role === 'content_manager';
  const canSupport = isSuperAdmin || role === 'support_manager';
  const canMore = isSuperAdmin || canContent || canSupport;

  // Ensure initial sub-tab inside Settings & More matches permission
  useEffect(() => {
    if (!isSuperAdmin) {
      if (canSupport) setMoreSubTab('tickets');
      else if (canContent) setMoreSubTab('cms');
    }
  }, [isSuperAdmin, canSupport, canContent]);

  const fetchStats = () => {
    setLoadingStats(true);
    apiRequest('/admin/stats')
      .then(res => setStats(res))
      .catch(() => {})
      .finally(() => setLoadingStats(false));
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (primaryTab === 'overview') {
      fetchStats();
    } else if (primaryTab === 'users') {
      apiRequest<{ users: any[] }>('/admin/users')
        .then(res => setUsersList(res.users || []))
        .catch(() => {});
    } else if (primaryTab === 'payments') {
      apiRequest<{ payments: any[] }>(`/admin/payments?status=${paymentFilter}`)
        .then(res => setPayments(res.payments || []))
        .catch(() => {});
    } else if (primaryTab === 'matches') {
      apiRequest<{ tournaments: any[] }>('/tournaments')
        .then(res => {
          const list = res.tournaments || [];
          setTournaments(list);
          if (list.length > 0 && !selectedTournamentForRoom) {
            handleSelectTournamentForRoom(list[0]);
          }
          if (list.length > 0 && !selectedTournamentForResults) {
            handleSelectTournamentForResults(list[0]);
          }
        })
        .catch(() => {});
    } else if (primaryTab === 'more') {
      if (moreSubTab === 'settings') {
        apiRequest<{ settings: Record<string, string> }>('/settings/public')
          .then(res => setSettings(res.settings || {}))
          .catch(() => {});
      } else if (moreSubTab === 'tickets') {
        apiRequest<{ tickets: any[] }>('/admin/tickets')
          .then(res => setAdminTickets(res.tickets || []))
          .catch(() => {});
      } else if (moreSubTab === 'cms') {
        apiRequest<{ pages: any[] }>('/cms/pages')
          .then(res => setPages(res.pages || []))
          .catch(() => {});
      } else if (moreSubTab === 'menus_home') {
        apiRequest<{ items: any[] }>('/cms/navigation')
          .then(res => setNavItems(res.items || []))
          .catch(() => {});
        apiRequest<{ sections: any[] }>('/cms/homepage-sections')
          .then(res => setSections(res.sections || []))
          .catch(() => {});
      } else if (moreSubTab === 'faqs_alerts') {
        apiRequest<{ faqs: any[] }>('/admin/faqs')
          .then(res => setFaqs(res.faqs || []))
          .catch(() => {});
        apiRequest<{ announcements: any[] }>('/admin/announcements')
          .then(res => setAnnouncements(res.announcements || []))
          .catch(() => {});
      } else if (moreSubTab === 'media_logs') {
        if (canContent) {
          apiRequest<{ items: any[] }>('/media')
            .then(res => setMediaItems(res.items || []))
            .catch(() => {});
        }
        if (isSuperAdmin) {
          apiRequest<{ logs: any[] }>('/admin/activity-logs')
            .then(res => setActivityLogs(res.logs || []))
            .catch(() => {});
        }
      }
    }
  }, [primaryTab, matchSubTab, moreSubTab, paymentFilter]);

  const handleSelectTournamentForRoom = async (t: any) => {
    setSelectedTournamentForRoom(t);
    setRoomMessage(null);
    try {
      const room = await apiRequest(`/rooms/${t.id}`);
      setRoomIdInput(room.room_id_code || '');
      setRoomPassInput(room.room_password || '');
      setRoomOpenTime(room.opening_time ? new Date(room.opening_time).toISOString().slice(0, 16) : '');
      setRoomMatchTime(room.match_start_time ? new Date(room.match_start_time).toISOString().slice(0, 16) : '');
      setRoomCloseTime(room.closing_time ? new Date(room.closing_time).toISOString().slice(0, 16) : '');
      setRoomStatus(room.status || 'scheduled');
    } catch {
      const mTime = new Date(t.match_at);
      const oTime = new Date(mTime.getTime() - 15 * 60000);
      setRoomOpenTime(oTime.toISOString().slice(0, 16));
      setRoomMatchTime(mTime.toISOString().slice(0, 16));
      setRoomCloseTime(new Date(mTime.getTime() + 45 * 60000).toISOString().slice(0, 16));
    }
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoomMessage(null);
    setRoomSaveStatus('loading');
    try {
      await apiRequest('/admin/rooms', {
        method: 'POST',
        body: JSON.stringify({
          tournament_id: selectedTournamentForRoom.id,
          room_id_code: roomIdInput.trim(),
          room_password: roomPassInput.trim(),
          opening_time: new Date(roomOpenTime).toISOString(),
          match_start_time: new Date(roomMatchTime).toISOString(),
          closing_time: new Date(roomCloseTime).toISOString(),
          status: roomStatus,
          is_published: 1
        })
      });
      setRoomSaveStatus('success');
      setRoomMessage('Room ID, Password and IST timing saved & confirmed.');
      setTimeout(() => {
        setRoomSaveStatus('idle');
        setRoomMessage(null);
      }, 3000);
    } catch (err: any) {
      setRoomSaveStatus('idle');
      alert(err.message);
    }
  };

  const handleRescheduleMatch = async () => {
    if (!roomOpenTime || !roomMatchTime || !selectedTournamentForRoom) return;
    try {
      const res = await apiRequest(`/admin/rooms/${selectedTournamentForRoom.id}/reschedule`, {
        method: 'PUT',
        body: JSON.stringify({
          newOpeningTime: new Date(roomOpenTime).toISOString(),
          newMatchStartTime: new Date(roomMatchTime).toISOString(),
          reason: rescheduleReason
        })
      });
      alert(`Match rescheduled! Alerts sent to ${res.notifiedCount} players.`);
      setRescheduleReason('');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openMatchInspector = async (t: any, initialTab: 'players' | 'ranks' = 'players') => {
    setInspectedMatch(t);
    setMatchInspectorTab(initialTab);
    setParticipantSearch('');
    setParticipantStatusFilter('all');
    setLoadingMatchDetails(true);
    setInspectorMatchStatus(t.status === 'Cancelled' ? 'Cancelled' : 'Completed');
    try {
      const res = await apiRequest<{
        tournament: any;
        participants: any[];
        results: any[];
        summary: any;
      }>(`/admin/tournaments/${t.id}/participants`);
      if (res.tournament) setInspectedMatch(res.tournament);
      setMatchParticipants(res.participants || []);
      setMatchSummary(res.summary || null);
      if (res.results && res.results.length > 0) {
        setInspectorResultsEntries(
          res.results.map(r => ({
            rank: Number(r.rank || 1),
            user_id: r.user_id || '',
            player_name: r.player_name || '',
            kills: Number(r.kills || 0),
            placement_points: Number(r.placement_points || 0),
            prize_amount: Number(r.prize_amount || 0),
            notes: r.notes || ''
          }))
        );
      } else {
        const matchObj = res.tournament || t;
        const breakdown = Array.isArray(matchObj.prize_breakdown) ? matchObj.prize_breakdown : [];
        if (breakdown.length > 0) {
          setInspectorResultsEntries(
            breakdown.map((p: any, idx: number) => {
              const rNum = Number(p.rank || idx + 1);
              return {
                rank: rNum,
                user_id: '',
                player_name: '',
                kills: 0,
                placement_points: getDefaultPlacementPoints(rNum),
                prize_amount: Math.max(0, Number(p.amount || 0)),
                notes: ''
              };
            })
          );
        } else {
          const prizePool = Number(matchObj.prize_pool || 0);
          setInspectorResultsEntries([
            { rank: 1, user_id: '', player_name: '', kills: 0, placement_points: 12, prize_amount: Math.round(prizePool * 0.5), notes: '' },
            { rank: 2, user_id: '', player_name: '', kills: 0, placement_points: 9, prize_amount: Math.round(prizePool * 0.3), notes: '' },
            { rank: 3, user_id: '', player_name: '', kills: 0, placement_points: 8, prize_amount: Math.round(prizePool * 0.2), notes: '' }
          ]);
        }
      }
    } catch (err: any) {
      alert(err.message || 'Failed to load match details.');
    } finally {
      setLoadingMatchDetails(false);
    }
  };

  const getOrdinalRankLabel = (rank: number) => {
    const mod100 = rank % 100;
    const suffix =
      mod100 >= 11 && mod100 <= 13
        ? 'th'
        : rank % 10 === 1
          ? 'st'
          : rank % 10 === 2
            ? 'nd'
            : rank % 10 === 3
              ? 'rd'
              : 'th';
    return `${rank}${suffix} Prize`;
  };

  const getConfiguredPrizeForRank = (tournament: any, rankNum: number): number => {
    const list = Array.isArray(tournament?.prize_breakdown) ? tournament.prize_breakdown : [];
    const found = list.find((p: any) => Number(p.rank) === rankNum);
    if (found && Number.isFinite(Number(found.amount))) {
      return Math.max(0, Number(found.amount));
    }
    if (list.length > 0) return 0;
    const prizePool = Number(tournament?.prize_pool || 0);
    if (rankNum === 1) return Math.round(prizePool * 0.5);
    if (rankNum === 2) return Math.round(prizePool * 0.3);
    if (rankNum === 3) return Math.round(prizePool * 0.2);
    return 0;
  };

  const getDefaultPlacementPoints = (rank: number) => {
    const table: Record<number, number> = { 1: 12, 2: 9, 3: 8, 4: 7, 5: 6, 6: 5, 7: 4, 8: 3, 9: 2, 10: 1 };
    return table[rank] ?? 0;
  };

  const handleAssignRankToParticipant = (participant: any) => {
    setInspectorResultsEntries(prev => {
      const existingIdx = prev.findIndex(
        r => (r.user_id && r.user_id === participant.user_id) ||
             (String(r.player_name || '').trim().toLowerCase() === String(participant.free_fire_ign || '').trim().toLowerCase())
      );
      if (existingIdx >= 0) return prev;
      const blankIdx = prev.findIndex(r => !String(r.player_name || '').trim() && !String(r.user_id || '').trim());
      if (blankIdx >= 0) {
        const next = [...prev];
        next[blankIdx] = {
          ...next[blankIdx],
          user_id: participant.user_id || '',
          player_name: participant.free_fire_ign || participant.username || 'Player'
        };
        return next;
      }
      const nextRank = prev.length + 1;
      return [
        ...prev,
        {
          rank: nextRank,
          user_id: participant.user_id || '',
          player_name: participant.free_fire_ign || participant.username || 'Player',
          kills: 0,
          placement_points: getDefaultPlacementPoints(nextRank),
          prize_amount: getConfiguredPrizeForRank(inspectedMatch, nextRank),
          notes: ''
        }
      ];
    });
    setMatchInspectorTab('ranks');
  };

  const handleSaveInspectorResults = async () => {
    if (!inspectedMatch) return;
    setInspectorResultsSaveStatus('loading');
    try {
      await apiRequest(`/admin/results/${inspectedMatch.id}`, {
        method: 'POST',
        body: JSON.stringify({
          entries: inspectorResultsEntries,
          tournament_status: inspectorMatchStatus
        })
      });
      setInspectorResultsSaveStatus('success');
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      const refreshed = await apiRequest<{ tournaments: any[] }>('/tournaments');
      setTournaments(refreshed.tournaments || []);
      await openMatchInspector(inspectedMatch, 'ranks');
      window.dispatchEvent(new Event('flaxy_tournaments_updated'));
      setTimeout(() => setInspectorResultsSaveStatus('idle'), 2800);
    } catch (err: any) {
      setInspectorResultsSaveStatus('idle');
      alert(err.message);
    }
  };

  const handleVerifyPayment = async (paymentId: string | number, status: 'approved' | 'rejected', reason = '') => {
    if (status === 'rejected') setRejectSaveStatus('loading');
    try {
      await apiRequest(`/admin/payments/${paymentId}/verify`, {
        method: 'POST',
        body: JSON.stringify({ status, rejection_reason: reason })
      });
      if (status === 'rejected') {
        setRejectSaveStatus('success');
        await new Promise(r => setTimeout(r, 450));
        setRejectSaveStatus('idle');
      }
      setRejectModalPayment(null);
      setRejectionReason('');
      if (primaryTab === 'payments') {
        apiRequest<{ payments: any[] }>(`/admin/payments?status=${paymentFilter}`)
          .then(res => setPayments(res.payments || []));
      }
      if (inspectedMatch) {
        await openMatchInspector(inspectedMatch, matchInspectorTab);
      }
      fetchStats();
    } catch (err: any) {
      setRejectSaveStatus('idle');
      alert(err.message);
    }
  };

  const handleCancelUnapprovedJoin = async (regId: string) => {
    if (!regId) return;
    setCancellingRegId(regId);
    try {
      await apiRequest(`/admin/registrations/${encodeURIComponent(regId)}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Match join cancelled by Admin before approval' })
      });
      setConfirmCancelRegId(null);
      if (primaryTab === 'payments') {
        apiRequest<{ payments: any[] }>(`/admin/payments?status=${paymentFilter}`)
          .then(res => setPayments(res.payments || []))
          .catch(() => {});
      }
      if (inspectedMatch) {
        await openMatchInspector(inspectedMatch, matchInspectorTab);
      }
      const refreshed = await apiRequest<{ tournaments: any[] }>('/tournaments').catch(() => null);
      if (refreshed?.tournaments) setTournaments(refreshed.tournaments);
      fetchStats();
      window.dispatchEvent(new Event('flaxy_tournaments_updated'));
    } catch (err: any) {
      alert(err.message || 'Could not cancel user registration.');
    } finally {
      setCancellingRegId(null);
    }
  };

  const handleSelectTournamentForResults = async (t: any) => {
    setSelectedTournamentForResults(t);
    try {
      const [res, partRes] = await Promise.all([
        apiRequest<{ results: any[] }>(`/results/tournament/${t.id}`),
        apiRequest<{ participants: any[] }>(`/admin/tournaments/${t.id}/participants`).catch(() => ({ participants: [] }))
      ]);
      setResultsTabParticipants(partRes.participants || []);
      if (res.results && res.results.length > 0) {
        setResultsEntries(res.results);
      } else {
        const breakdown = Array.isArray(t?.prize_breakdown) ? t.prize_breakdown : [];
        if (breakdown.length > 0) {
          setResultsEntries(
            breakdown.map((p: any, idx: number) => {
              const rNum = Number(p.rank || idx + 1);
              return {
                rank: rNum,
                user_id: '',
                player_name: '',
                kills: 0,
                placement_points: getDefaultPlacementPoints(rNum),
                prize_amount: Math.max(0, Number(p.amount || 0))
              };
            })
          );
        } else {
          setResultsEntries([
            { rank: 1, user_id: '', player_name: '', kills: 0, placement_points: 12, prize_amount: Math.round(t.prize_pool * 0.5) },
            { rank: 2, user_id: '', player_name: '', kills: 0, placement_points: 9, prize_amount: Math.round(t.prize_pool * 0.3) },
            { rank: 3, user_id: '', player_name: '', kills: 0, placement_points: 8, prize_amount: Math.round(t.prize_pool * 0.2) }
          ]);
        }
      }
    } catch {}
  };

  const handleSaveResults = async () => {
    if (!selectedTournamentForResults) return;
    setResultsSaveStatus('loading');
    try {
      await apiRequest(`/admin/results/${selectedTournamentForResults.id}`, {
        method: 'POST',
        body: JSON.stringify({ entries: resultsEntries, tournament_status: 'Completed' })
      });
      setResultsSaveStatus('success');
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      const refreshed = await apiRequest<{ tournaments: any[] }>('/tournaments');
      setTournaments(refreshed.tournaments || []);
      window.dispatchEvent(new Event('flaxy_tournaments_updated'));
      setTimeout(() => setResultsSaveStatus('idle'), 2800);
    } catch (err: any) {
      setResultsSaveStatus('idle');
      alert(err.message);
    }
  };

  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    setPageSaveStatus('loading');
    try {
      if (editingPage.id) {
        await apiRequest(`/cms/pages/${editingPage.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingPage)
        });
      } else {
        await apiRequest('/cms/pages', {
          method: 'POST',
          body: JSON.stringify(editingPage)
        });
      }
      setPageSaveStatus('success');
      await new Promise(r => setTimeout(r, 500));
      setPageSaveStatus('idle');
      setShowPageModal(false);
      setEditingPage(null);
      apiRequest<{ pages: any[] }>('/cms/pages').then(res => setPages(res.pages || []));
    } catch (err: any) {
      setPageSaveStatus('idle');
      alert(err.message);
    }
  };

  const handleViewVersions = async (pageId: string | number) => {
    try {
      const res = await apiRequest<{ versions: any[] }>(`/cms/pages/${pageId}/versions`);
      setPageVersions(res.versions || []);
      setShowVersionsDrawer(true);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRestoreVersion = async (pageId: string | number, versionNum: number) => {
    if (!confirm(`Restore this page back to Version ${versionNum}?`)) return;
    try {
      await apiRequest(`/cms/pages/${pageId}/restore/${versionNum}`, { method: 'POST' });
      setShowVersionsDrawer(false);
      apiRequest<{ pages: any[] }>('/cms/pages').then(res => setPages(res.pages || []));
      alert(`Restored to Version ${versionNum}!`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaveStatus('loading');
    try {
      const payloadToSave = {
        ...settings,
        founder_photo_url: settings.founder_photo_url?.startsWith('data:image/')
          ? settings.founder_photo_url
          : normalizeImageUrl(settings.founder_photo_url)
      };
      const res = await apiRequest<{ success?: boolean; settings?: Record<string, string> }>('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings: payloadToSave })
      });
      const savedSettings = res?.settings || payloadToSave;
      setSettings(savedSettings);
      try {
        localStorage.setItem('flaxy_site_settings', JSON.stringify(savedSettings));
        window.dispatchEvent(new Event('flaxy_settings_updated'));
      } catch {}
      setSettingsSaveStatus('success');
      setSettingsSaved(true);
      setTimeout(() => {
        setSettingsSaveStatus('idle');
        setSettingsSaved(false);
      }, 3000);
    } catch (err: any) {
      setSettingsSaveStatus('idle');
      alert(err.message);
    }
  };

  const handleUpdateUser = async (userId: string | number, targetRole: string, isBlocked: boolean) => {
    const actionText = isBlocked ? 'BLOCK' : 'UNBLOCK';
    if (!window.confirm(`Confirm ${actionText} / role update for this user account?`)) {
      return;
    }
    try {
      await apiRequest(`/admin/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify({ role: targetRole, is_blocked: isBlocked })
      });
      const res = await apiRequest<{ users: any[] }>('/admin/users');
      setUsersList(res.users || []);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleQrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setSettings(prev => ({ ...prev, payment_qr_url: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleFounderPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const result = reader.result as string;
      const compressed = await compressImageDataUrl(result, 600, 0.72);
      setSettings(prev => ({ ...prev, founder_photo_url: compressed }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleOpenAdminTicket = async (ticket: any) => {
    setActiveAdminTicket(ticket);
    try {
      const res = await apiRequest<{ replies: any[] }>(`/tickets/${ticket.id}/messages`);
      setTicketReplies(res.replies || []);
    } catch {
      setTicketReplies([]);
    }
  };

  const handleAdminTicketReply = async (ticketId: string | number) => {
    if (!ticketReplyText.trim()) return;
    try {
      await apiRequest(`/tickets/${ticketId}/reply`, {
        method: 'POST',
        body: JSON.stringify({ message: ticketReplyText })
      });
      setTicketReplyText('');
      const res = await apiRequest<{ replies: any[] }>(`/tickets/${ticketId}/messages`);
      setTicketReplies(res.replies || []);
      apiRequest<{ tickets: any[] }>('/admin/tickets').then(r => setAdminTickets(r.tickets || []));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdateTicketStatus = async (ticketId: string | number, status: string) => {
    try {
      await apiRequest(`/admin/tickets/${ticketId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, priority: activeAdminTicket?.priority || 'normal' })
      });
      if (activeAdminTicket?.id === ticketId) {
        setActiveAdminTicket({ ...activeAdminTicket, status });
      }
      apiRequest<{ tickets: any[] }>('/admin/tickets').then(r => setAdminTickets(r.tickets || []));
      fetchStats();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const isStaff =
    user &&
    ['super_admin', 'tournament_manager', 'payment_manager', 'content_manager', 'support_manager'].includes(
      user.role
    );

  if (!user && (isLoading || !isAuthReady)) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-3">
        <div className="w-10 h-10 mx-auto rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
        <p className="text-sm text-slate-600 dark:text-slate-400">Restoring your session...</p>
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <Shield className="w-8 h-8" />
        </div>
        <div className="space-y-1.5">
          <h2 className="font-gaming font-extrabold text-2xl text-slate-900 dark:text-white">
            ADMIN PANEL
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm max-w-md mx-auto">
            {user ? (
              <span>
                Signed in as <strong className="text-orange-600 dark:text-orange-400">@{user.username}</strong>. Only staff and admins can open this panel.
              </span>
            ) : (
              <span>Log in with an Admin account to manage users, payments, and matches.</span>
            )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('home')}
            className="w-full sm:w-auto px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white font-gaming font-bold text-xs rounded-xl shadow flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          {onOpenAuth && (
            <button
              onClick={() => onOpenAuth('admin_login')}
              className="w-full sm:w-auto px-5 py-3 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-gaming font-semibold text-xs rounded-xl flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
            >
              <Key className="w-4 h-4 text-amber-500" />
              <span>{user ? 'Switch to Admin Account' : 'Admin Login'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-xs focus:outline-none focus:border-orange-500';
  const cardCls =
    'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24">
      {/* Compact Header */}
      <div className={`${cardCls} p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-gaming font-extrabold text-lg sm:text-xl text-slate-900 dark:text-white">
                FLAXY ADMIN PANEL
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 uppercase">
                {user?.role.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage Users, Payments, Matches, Rooms, UPI QR & Social Links
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('home')}
          className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 self-start sm:self-auto min-h-[40px]"
        >
          View Site →
        </button>
      </div>

      {/* Primary Simple 5-Tab Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        {[
          { id: 'overview' as PrimaryTab, label: 'Overview', icon: LayoutDashboard, show: true },
          { id: 'users' as PrimaryTab, label: 'User Management', icon: Users, show: isSuperAdmin },
          {
            id: 'payments' as PrimaryTab,
            label: 'Payment Management',
            icon: CreditCard,
            count: stats.pendingPayments,
            show: canPayments
          },
          { id: 'matches' as PrimaryTab, label: 'Match Management', icon: Trophy, show: canTournaments },
          {
            id: 'more' as PrimaryTab,
            label: 'Settings & More',
            icon: Settings,
            count: stats.openTickets,
            show: canMore
          }
        ]
          .filter(t => t.show)
          .map(tab => {
            const Icon = tab.icon;
            const isActive = primaryTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setPrimaryTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-gaming font-bold rounded-xl transition-all flex items-center gap-1.5 min-h-[40px] ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums ${
                      isActive ? 'bg-white text-orange-600' : 'bg-red-500 text-white'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
      </div>

      {/* ========================================================= */}
      {/* 1. OVERVIEW */}
      {/* ========================================================= */}
      {primaryTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Users', value: stats.totalUsers || 0, cls: 'text-slate-900 dark:text-white' },
              { label: 'Matches', value: stats.totalTournaments || 0, cls: 'text-orange-600 dark:text-orange-400' },
              { label: 'Pending UPI', value: stats.pendingPayments || 0, cls: 'text-amber-600 dark:text-amber-400' },
              { label: 'Approved ₹', value: formatINR(stats.totalRevenue || 0), cls: 'text-emerald-600 dark:text-emerald-400' },
              { label: 'Live Matches', value: stats.liveMatches || 0, cls: 'text-red-600 dark:text-red-400' },
              { label: 'Open Tickets', value: stats.openTickets || 0, cls: 'text-indigo-600 dark:text-indigo-400' }
            ].map(item => (
              <div key={item.label} className={`${cardCls} p-4 text-center space-y-1`}>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase">
                  {item.label}
                </div>
                <div className={`font-gaming font-extrabold text-xl tabular-nums ${item.cls}`}>
                  {loadingStats ? '...' : item.value}
                </div>
              </div>
            ))}
          </div>

          {/* 3 Main Core Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {isSuperAdmin && (
              <button
                onClick={() => setPrimaryTab('users')}
                className={`${cardCls} p-5 text-left hover:border-orange-500/60 transition-all space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-orange-600 dark:text-orange-400">Open →</span>
                </div>
                <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                  User Management
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Block/Unblock users, reset passwords, and set staff roles.
                </p>
              </button>
            )}

            {canPayments && (
              <button
                onClick={() => setPrimaryTab('payments')}
                className={`${cardCls} p-5 text-left hover:border-orange-500/60 transition-all space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {stats.pendingPayments || 0} Pending →
                  </span>
                </div>
                <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                  Payment Management
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Verify UTR, check screenshots, chat on WhatsApp, and Approve/Reject.
                </p>
              </button>
            )}

            {canTournaments && (
              <button
                onClick={() => {
                  setMatchSubTab('tournaments');
                  setPrimaryTab('matches');
                }}
                className={`${cardCls} p-5 text-left hover:border-orange-500/60 transition-all space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-orange-600 dark:text-orange-400">Open →</span>
                </div>
                <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                  Match Management
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Create matches, update Room ID & Pass, and publish winners.
                </p>
              </button>
            )}
          </div>

          {/* Quick Links to Extra Tools */}
          {canMore && (
            <div className={`${cardCls} p-5 space-y-3`}>
              <h3 className="font-gaming font-bold text-sm text-slate-900 dark:text-white uppercase">
                Quick Tools
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {isSuperAdmin && (
                  <button
                    onClick={() => {
                      setMoreSubTab('settings');
                      setPrimaryTab('more');
                    }}
                    className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold text-xs rounded-xl flex items-center gap-1.5"
                  >
                    <QrCode className="w-4 h-4 text-orange-500" />
                    <span>UPI QR, Support & Social Links</span>
                  </button>
                )}
                {canSupport && (
                  <button
                    onClick={() => {
                      setMoreSubTab('tickets');
                      setPrimaryTab('more');
                    }}
                    className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold text-xs rounded-xl flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-4 h-4 text-indigo-500" />
                    <span>Support Tickets ({stats.openTickets || 0})</span>
                  </button>
                )}
                {canContent && (
                  <button
                    onClick={() => {
                      setMoreSubTab('cms');
                      setPrimaryTab('more');
                    }}
                    className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold text-xs rounded-xl flex items-center gap-1.5"
                  >
                    <FileText className="w-4 h-4 text-cyan-500" />
                    <span>Policy Pages & CMS</span>
                  </button>
                )}
                {(canContent || canSupport || isSuperAdmin) && (
                  <button
                    onClick={() => {
                      setMoreSubTab('faqs_alerts');
                      setPrimaryTab('more');
                    }}
                    className="px-3.5 py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-700 dark:text-orange-400 border border-orange-500/30 font-semibold text-xs rounded-xl flex items-center gap-1.5"
                  >
                    <Bell className="w-4 h-4" />
                    <span>Send Notification to All Users</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Recent Activity */}
          {stats.recentLogs && stats.recentLogs.length > 0 && (
            <div className={`${cardCls} p-5 space-y-3`}>
              <div className="flex items-center justify-between">
                <h3 className="font-gaming font-bold text-sm text-slate-900 dark:text-white uppercase">
                  Recent Activity
                </h3>
                {isSuperAdmin && (
                  <button
                    onClick={() => {
                      setMoreSubTab('media_logs');
                      setPrimaryTab('more');
                    }}
                    className="text-xs text-orange-600 dark:text-orange-400 hover:underline font-semibold"
                  >
                    View All Logs →
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {stats.recentLogs.slice(0, 6).map((log: any) => (
                  <div
                    key={log.id}
                    className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="text-slate-700 dark:text-slate-300">
                      <strong className="text-orange-600 dark:text-orange-400">{log.admin_name}</strong>{' '}
                      <span className="font-mono text-slate-900 dark:text-white">[{log.action}]</span>: {log.details}
                    </div>
                    <span className="text-[10px] text-slate-500 shrink-0">
                      {formatISTDateTime(log.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. USER MANAGEMENT */}
      {/* ========================================================= */}
      {primaryTab === 'users' && isSuperAdmin && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-gaming font-bold text-lg text-slate-900 dark:text-white">
                USER MANAGEMENT
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Search players, Block/Unblock accounts, and change staff roles.
              </p>
            </div>
            <input
              type="text"
              placeholder="Search name, email, IGN, UID..."
              value={userSearch}
              onChange={e => setUserSearch(e.target.value)}
              className="px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-orange-500 w-full sm:w-64"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {[
              { id: 'all' as const, label: `All (${usersList.length})`, activeCls: 'bg-orange-500 text-white' },
              {
                id: 'active' as const,
                label: `Active (${usersList.filter(u => !u.is_blocked).length})`,
                activeCls: 'bg-emerald-500 text-white'
              },
              {
                id: 'blocked' as const,
                label: `Blocked (${usersList.filter(u => u.is_blocked).length})`,
                activeCls: 'bg-red-600 text-white'
              },
              {
                id: 'staff' as const,
                label: `Staff (${usersList.filter(u => u.role !== 'user').length})`,
                activeCls: 'bg-amber-500 text-slate-950'
              }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setUserFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
                  userFilter === f.id
                    ? `${f.activeCls} shadow-sm`
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className={`${cardCls} divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden text-xs`}>
            {usersList
              .filter(u => {
                const q = userSearch.toLowerCase();
                const matches =
                  u.username?.toLowerCase().includes(q) ||
                  u.email?.toLowerCase().includes(q) ||
                  u.free_fire_ign?.toLowerCase().includes(q) ||
                  u.free_fire_uid?.includes(userSearch);
                if (!matches) return false;
                if (userFilter === 'active') return !u.is_blocked;
                if (userFilter === 'blocked') return Boolean(u.is_blocked);
                if (userFilter === 'staff') return u.role !== 'user';
                return true;
              })
              .map(u => (
                <div
                  key={u.id}
                  className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                    u.is_blocked ? 'bg-red-500/5 border-l-4 border-l-red-500' : ''
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">{u.username}</span>
                      <span className="text-slate-500 dark:text-slate-400 break-all">({u.email})</span>
                      {u.is_blocked ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-600 dark:text-red-400 font-bold uppercase text-[10px] border border-red-500/30">
                          Blocked
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold uppercase text-[10px] border border-emerald-500/30">
                          Active
                        </span>
                      )}
                      {u.role !== 'user' && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[10px] uppercase font-bold border border-amber-500/30">
                          {u.role.replace('_', ' ')}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                      <span>IGN: <strong className="text-slate-900 dark:text-slate-200">{u.free_fire_ign || 'N/A'}</strong></span>
                      <span>•</span>
                      <span>UID: <strong className="text-slate-900 dark:text-slate-200 font-mono">{u.free_fire_uid || 'N/A'}</strong></span>
                      {u.phone && (
                        <>
                          <span>•</span>
                          <span>Phone: <strong className="text-slate-900 dark:text-slate-200">{u.phone}</strong></span>
                        </>
                      )}
                      <span>•</span>
                      <span>Joined: {formatISTDateTime(u.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={u.role}
                      onChange={e => handleUpdateUser(u.id, e.target.value, Boolean(u.is_blocked))}
                      className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-xs text-orange-600 dark:text-orange-400 font-bold focus:outline-none min-h-[36px]"
                    >
                      <option value="user">Player</option>
                      <option value="super_admin">Super Admin</option>
                      <option value="tournament_manager">Tournament Mgr</option>
                      <option value="payment_manager">Payment Mgr</option>
                      <option value="content_manager">Content Mgr</option>
                      <option value="support_manager">Support Mgr</option>
                    </select>

                    {u.is_blocked ? (
                      <button
                        type="button"
                        onClick={() => handleUpdateUser(u.id, u.role, false)}
                        className="px-3 py-1.5 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1 shadow-sm min-h-[36px]"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Unblock</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleUpdateUser(u.id, u.role, true)}
                        className="px-3 py-1.5 rounded-xl font-bold text-xs bg-red-600 hover:bg-red-700 text-white flex items-center gap-1 shadow-sm min-h-[36px]"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Block</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. PAYMENT MANAGEMENT */}
      {/* ========================================================= */}
      {primaryTab === 'payments' && canPayments && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-gaming font-bold text-lg text-slate-900 dark:text-white">
                PAYMENT MANAGEMENT
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verify player UTR references and UPI screenshots before approving slots.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['pending', 'approved', 'rejected', 'all'].map(status => (
                <button
                  key={status}
                  onClick={() => setPaymentFilter(status)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-gaming font-bold capitalize transition-all ${
                    paymentFilter === status
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {payments.length === 0 ? (
            <div className={`${cardCls} py-14 text-center text-slate-500 text-sm`}>
              No {paymentFilter} payments found.
            </div>
          ) : (
            <div className="space-y-3">
              {payments.map(p => (
                <div
                  key={p.id}
                  className={`${cardCls} p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">{p.username}</span>
                      <span className="text-slate-500 font-mono">UID: {p.free_fire_uid || 'N/A'}</span>
                      <span className="text-slate-500">({p.free_fire_ign})</span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${
                          p.status === 'approved'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : p.status === 'rejected'
                              ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <div className="text-slate-700 dark:text-slate-300">
                      Match: <strong>{p.tournament_title}</strong>
                    </div>

                    <div className="font-mono text-orange-600 dark:text-orange-400 font-bold">
                      UTR: {p.transaction_ref}
                    </div>

                    {p.whatsapp_number && (
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <span className="text-slate-500">
                          WhatsApp: <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{p.whatsapp_number}</strong>
                        </span>
                        <a
                          href={`https://wa.me/${p.whatsapp_number.replace(/[^0-9]/g, '')}?text=Hello%20${p.username},%20regarding%20your%20Flaxy%20tournament%20payment%20UTR%20${p.transaction_ref}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white font-bold text-[10px] inline-flex items-center gap-1"
                        >
                          <span>WhatsApp</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    )}

                    <div className="text-[11px] text-slate-500">
                      Submitted: {formatISTDateTime(p.created_at)}
                      {p.verified_by_admin_name && ` • Verified by ${p.verified_by_admin_name}`}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <div className="font-gaming font-extrabold text-lg text-emerald-600 dark:text-emerald-400 tabular-nums mr-1">
                      {formatINR(p.amount)}
                    </div>

                    {p.screenshot_url && (
                      <button
                        onClick={() => setViewingScreenshot(p.screenshot_url)}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl font-semibold inline-flex items-center gap-1.5 min-h-[36px]"
                      >
                        <Eye className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                        <span>Receipt</span>
                      </button>
                    )}

                    {p.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleVerifyPayment(p.id, 'approved')}
                          className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl min-h-[36px] cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => setRejectModalPayment(p)}
                          className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl min-h-[36px] cursor-pointer"
                        >
                          Reject
                        </button>
                        {p.registration_id && (
                          confirmCancelRegId === p.registration_id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={cancellingRegId === p.registration_id}
                                onClick={() => handleCancelUnapprovedJoin(p.registration_id)}
                                className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-xl min-h-[36px] cursor-pointer disabled:opacity-50"
                              >
                                {cancellingRegId === p.registration_id ? 'Cancelling...' : 'Confirm Cancel'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelRegId(null)}
                                className="px-2.5 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl min-h-[36px] cursor-pointer"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelRegId(p.registration_id)}
                              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30 font-bold rounded-xl min-h-[36px] cursor-pointer"
                            >
                              Cancel Join
                            </button>
                          )
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. MATCH MANAGEMENT (Matches / Rooms / Results) */}
      {/* ========================================================= */}
      {primaryTab === 'matches' && canTournaments && (
        <div className="space-y-5">
          {/* Sub-tab bar */}
          <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            {[
              { id: 'tournaments' as MatchSubTab, label: 'Matches', icon: Trophy },
              { id: 'rooms' as MatchSubTab, label: 'Room ID & Time', icon: Clock },
              { id: 'results' as MatchSubTab, label: 'Results & Winners', icon: CheckCircle2 }
            ].map(sub => {
              const Icon = sub.icon;
              const active = matchSubTab === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => {
                    setMatchSubTab(sub.id);
                    if (sub.id === 'tournaments') setInspectedMatch(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-gaming font-bold flex items-center gap-1.5 transition-all ${
                    active
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>

          {/* 4A: MATCHES LIST OR PER-MATCH INSPECTOR */}
          {matchSubTab === 'tournaments' && !inspectedMatch && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-gaming font-bold text-lg text-slate-900 dark:text-white">
                    MATCH MANAGEMENT
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Host matches, edit slots &amp; description, inspect joined players, and assign winner ranks.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTournament({
                      title: '',
                      description: '',
                      game_mode: 'Solo',
                      map_name: 'Bermuda',
                      entry_fee: 50,
                      prize_pool: 3000,
                      prize_breakdown: [
                        { rank: 1, amount: '' },
                        { rank: 2, amount: '' }
                      ],
                      total_slots: 48,
                      available_slots: 48,
                      match_at: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
                      status: 'Registration Open',
                      rules_text: 'Standard Free Fire Mobile Only rules. No emulators.'
                    });
                    setShowTournamentModal(true);
                  }}
                  className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-gaming font-bold text-xs rounded-xl shadow flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Match</span>
                </button>
              </div>

              <div className="space-y-3">
                {tournaments.map(t => {
                  const joinedCount = Math.max(0, Number(t.total_slots || 0) - Number(t.available_slots || 0));
                  return (
                    <div
                      key={t.id}
                      className={`${cardCls} p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs hover:border-orange-500/40 transition-colors`}
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openMatchInspector(t, 'players')}
                            className="font-bold text-slate-900 dark:text-white hover:text-orange-600 dark:hover:text-orange-400 text-sm font-gaming text-left cursor-pointer"
                          >
                            {t.title}
                          </button>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-orange-600 dark:text-orange-400 font-bold uppercase">
                            {t.game_mode}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                            {t.map_name}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold uppercase">
                            {t.status}
                          </span>
                        </div>
                        {t.description && String(t.description).trim() && (
                          <p className="text-slate-600 dark:text-slate-400 line-clamp-1 text-[11px]">
                            {t.description}
                          </p>
                        )}
                        <div className="text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-0.5 tabular-nums">
                          <span>
                            Players: <strong className="text-slate-800 dark:text-slate-200">{joinedCount}/{t.total_slots}</strong>
                          </span>
                          <span>•</span>
                          <span>Entry: <strong>{formatINR(t.entry_fee)}</strong></span>
                          <span>•</span>
                          <span>Prize: <strong>{formatINR(t.prize_pool)}</strong></span>
                          <span>•</span>
                          <span>{formatISTDateTime(t.match_at)}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openMatchInspector(t, 'players')}
                          className="px-3 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Players ({joinedCount}) &amp; Ranks</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTournament({
                              ...t,
                              description: t.description || '',
                              prize_breakdown:
                                Array.isArray(t.prize_breakdown) && t.prize_breakdown.length > 0
                                  ? t.prize_breakdown.map((p: any, idx: number) => ({
                                      rank: Number(p.rank || idx + 1),
                                      amount: p.amount ?? ''
                                    }))
                                  : [
                                      { rank: 1, amount: '' },
                                      { rank: 2, amount: '' }
                                    ],
                              match_at: t.match_at ? new Date(t.match_at).toISOString().slice(0, 16) : ''
                            });
                            setShowTournamentModal(true);
                          }}
                          className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectTournamentForRoom(t);
                            setMatchSubTab('rooms');
                          }}
                          className="px-3 py-2 bg-orange-500/15 text-orange-600 dark:text-orange-400 hover:bg-orange-500 hover:text-white rounded-xl font-bold transition-colors cursor-pointer"
                        >
                          Room ID
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4A-2: PER-MATCH INSPECTOR (FULL PLAYER DETAILS + RANK ASSIGNMENT) */}
          {matchSubTab === 'tournaments' && inspectedMatch && (
            <div className="space-y-4">
              {/* Top Navigation & Match Header */}
              <div className={`${cardCls} p-4 sm:p-5 space-y-4`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setInspectedMatch(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer mb-1"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to All Matches</span>
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-gaming font-extrabold text-lg sm:text-xl text-slate-900 dark:text-white">
                        {inspectedMatch.title}
                      </h2>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-orange-600 dark:text-orange-400 text-[11px] font-bold uppercase">
                        {inspectedMatch.game_mode} · {inspectedMatch.map_name}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold uppercase">
                        {inspectedMatch.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>Match Time: <strong>{formatISTDateTime(inspectedMatch.match_at)}</strong></span>
                      <span>•</span>
                      <span>Entry: <strong>{formatINR(inspectedMatch.entry_fee || 0)}</strong></span>
                      <span>•</span>
                      <span>Prize Pool: <strong className="text-emerald-600 dark:text-emerald-400">{formatINR(inspectedMatch.prize_pool || 0)}</strong></span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTournament({
                          ...inspectedMatch,
                          description: inspectedMatch.description || '',
                          match_at: inspectedMatch.match_at ? new Date(inspectedMatch.match_at).toISOString().slice(0, 16) : ''
                        });
                        setShowTournamentModal(true);
                      }}
                      className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit Match &amp; Slots</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectTournamentForRoom(inspectedMatch);
                        setInspectedMatch(null);
                        setMatchSubTab('rooms');
                      }}
                      className="px-3 py-2 bg-orange-500/15 text-orange-600 dark:text-orange-400 hover:bg-orange-500 hover:text-white rounded-xl font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Room ID</span>
                    </button>
                  </div>
                </div>

                {inspectedMatch.description && String(inspectedMatch.description).trim() && (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line">
                    <span className="font-bold text-slate-900 dark:text-white block mb-0.5">Match Description:</span>
                    {inspectedMatch.description}
                  </div>
                )}

                {/* Summary Stats Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500">Verified Room Slots</div>
                    <div className="font-gaming font-bold text-lg text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {matchSummary?.joinedCount ?? matchParticipants.filter(p => p.payment_status === 'approved').length} / {inspectedMatch.total_slots}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-400">Approved Slots</div>
                    <div className="font-gaming font-bold text-lg text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
                      {matchSummary?.approvedCount ?? matchParticipants.filter(p => p.payment_status === 'approved').length}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
                    <div className="text-[11px] text-amber-700 dark:text-amber-400">Pending / Unpaid</div>
                    <div className="font-gaming font-bold text-lg text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">
                      {matchSummary?.pendingCount ?? matchParticipants.filter(p => p.payment_status === 'pending').length} Pending · {matchSummary?.unpaidCount ?? matchParticipants.filter(p => p.payment_status === 'unpaid').length} Unpaid
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-orange-500/5 border border-orange-500/20">
                    <div className="text-[11px] text-orange-700 dark:text-orange-400">Ranked / Collection</div>
                    <div className="font-gaming font-bold text-lg text-orange-600 dark:text-orange-400 tabular-nums mt-0.5">
                      {matchSummary?.rankedCount ?? 0} Ranked · {formatINR(matchSummary?.totalRevenue ?? 0)}
                    </div>
                  </div>
                </div>

                {/* Inspector Mode Switch */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setMatchInspectorTab('players')}
                    className={`px-4 py-2 rounded-xl text-xs font-gaming font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      matchInspectorTab === 'players'
                        ? 'bg-orange-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>All Player Details ({matchParticipants.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMatchInspectorTab('ranks')}
                    className={`px-4 py-2 rounded-xl text-xs font-gaming font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      matchInspectorTab === 'ranks'
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Assign Ranks &amp; Winners</span>
                  </button>
                </div>
              </div>

              {loadingMatchDetails ? (
                <div className={`${cardCls} p-10 text-center text-xs text-slate-500`}>
                  Loading match players and details...
                </div>
              ) : matchInspectorTab === 'players' ? (
                <div className="space-y-3">
                  {/* Search & Status Filters */}
                  <div className={`${cardCls} p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs`}>
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search by IGN, Free Fire UID, Username, UTR, WhatsApp, or Slot #..."
                        value={participantSearch}
                        onChange={e => setParticipantSearch(e.target.value)}
                        className={`${inputCls} pl-8`}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(['all', 'approved', 'pending', 'unpaid', 'rejected'] as const).map(st => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setParticipantStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-lg font-bold capitalize cursor-pointer ${
                            participantStatusFilter === st
                              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(() => {
                    const q = participantSearch.trim().toLowerCase();
                    const filteredParticipants = matchParticipants.filter(p => {
                      if (participantStatusFilter !== 'all' && p.payment_status !== participantStatusFilter) {
                        return false;
                      }
                      if (!q) return true;
                      return (
                        String(p.free_fire_ign || '').toLowerCase().includes(q) ||
                        String(p.free_fire_uid || '').toLowerCase().includes(q) ||
                        String(p.username || '').toLowerCase().includes(q) ||
                        String(p.full_name || '').toLowerCase().includes(q) ||
                        String(p.email || '').toLowerCase().includes(q) ||
                        String(p.phone || '').toLowerCase().includes(q) ||
                        String(p.payment?.transaction_ref || '').toLowerCase().includes(q) ||
                        String(p.payment?.whatsapp_number || '').toLowerCase().includes(q) ||
                        String(p.slot_number || '').includes(q)
                      );
                    });

                    if (filteredParticipants.length === 0) {
                      return (
                        <div className={`${cardCls} p-10 text-center text-xs text-slate-500`}>
                          No players match this filter in {inspectedMatch.title}.
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-2.5">
                        {filteredParticipants.map((p, idx) => (
                          <div
                            key={p.registration_id || idx}
                            className={`${cardCls} p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs`}
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <div className="flex flex-col items-center gap-1 shrink-0">
                                <img
                                  src={getSafeImageUrl(p.avatar_url, DEFAULT_PLAYER_AVATAR)}
                                  alt={p.free_fire_ign}
                                  className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                                  onError={e => {
                                    (e.currentTarget as HTMLImageElement).src = DEFAULT_PLAYER_AVATAR;
                                  }}
                                />
                                <span
                                  className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] ${
                                    p.payment_status === 'approved'
                                      ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                  }`}
                                >
                                  {p.payment_status === 'approved' ? `Slot #${p.slot_number}` : 'Unverified'}
                                </span>
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-gaming font-bold text-sm text-slate-900 dark:text-white">
                                    {p.free_fire_ign || p.username}
                                  </span>
                                  <span className="text-slate-500">@{p.username}</span>
                                  {p.full_name && (
                                    <span className="text-slate-500">({p.full_name})</span>
                                  )}
                                  <span
                                    className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                                      p.payment_status === 'approved'
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                        : p.payment_status === 'rejected'
                                          ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                                          : p.payment_status === 'unpaid'
                                            ? 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                                    }`}
                                  >
                                    {p.payment_status === 'unpaid' ? 'Unpaid (Not Counted)' : p.payment_status}
                                  </span>
                                  {p.result && (
                                    <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-gaming font-bold text-[10px]">
                                      Rank #{p.result.rank} · {p.result.kills} Kills · {p.result.total_points} Pts
                                      {p.result.prize_amount > 0 ? ` · ${formatINR(p.result.prize_amount)}` : ''}
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
                                  <span>
                                    FF UID: <strong className="font-mono text-slate-900 dark:text-white">{p.free_fire_uid || 'Not set'}</strong>
                                  </span>
                                  {p.payment?.transaction_ref && (
                                    <span>
                                      UTR: <strong className="font-mono text-orange-600 dark:text-orange-400">{p.payment.transaction_ref}</strong>
                                    </span>
                                  )}
                                  {p.payment?.whatsapp_number && (
                                    <span>
                                      WhatsApp: <strong className="font-mono">{p.payment.whatsapp_number}</strong>
                                    </span>
                                  )}
                                  {p.phone && !p.payment?.whatsapp_number && (
                                    <span>
                                      Phone: <strong className="font-mono">{p.phone}</strong>
                                    </span>
                                  )}
                                  {p.email && (
                                    <span>
                                      Email: <strong className="font-mono">{p.email}</strong>
                                    </span>
                                  )}
                                  {p.registered_at && (
                                    <span className="text-slate-500">
                                      Joined: {formatISTDateTime(p.registered_at)}
                                    </span>
                                  )}
                                </div>

                                {p.team && (
                                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] flex flex-wrap items-center gap-2">
                                    <span className="font-bold text-orange-600 dark:text-orange-400">
                                      Team: {p.team.name} [{p.team.tag}]
                                    </span>
                                    {(p.team.members || []).map((m: any, mIdx: number) => (
                                      <span key={mIdx} className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                        {m.free_fire_ign} (UID: {m.free_fire_uid || 'N/A'})
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {p.rejection_reason && (
                                  <div className="text-red-600 dark:text-red-400 text-[11px]">
                                    Rejection reason: {p.rejection_reason}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Actions on right */}
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {p.payment?.screenshot_url && (
                                <button
                                  type="button"
                                  onClick={() => setViewingScreenshot(p.payment.screenshot_url)}
                                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Proof</span>
                                </button>
                              )}

                              {canPayments && p.payment?.id && p.payment_status === 'pending' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleVerifyPayment(p.payment.id, 'approved')}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setRejectModalPayment(p.payment)}
                                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}

                              {p.payment_status !== 'approved' && (
                                confirmCancelRegId === p.registration_id ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={cancellingRegId === p.registration_id}
                                      onClick={() => handleCancelUnapprovedJoin(p.registration_id)}
                                      className="px-3 py-1.5 bg-rose-700 hover:bg-rose-800 text-white rounded-xl font-bold cursor-pointer disabled:opacity-50"
                                    >
                                      {cancellingRegId === p.registration_id ? 'Cancelling...' : 'Confirm Cancel'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmCancelRegId(null)}
                                      className="px-2.5 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold cursor-pointer"
                                    >
                                      Keep
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmCancelRegId(p.registration_id)}
                                    className="px-3 py-1.5 bg-red-500/10 hover:bg-red-600 text-red-600 hover:text-white border border-red-500/30 rounded-xl font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    <span>Cancel Match</span>
                                  </button>
                                )
                              )}

                              {p.payment_status === 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => handleAssignRankToParticipant(p)}
                                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-gaming font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Award className="w-3.5 h-3.5" />
                                  <span>{p.result ? `Edit Rank (#${p.result.rank})` : 'Assign Rank'}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              ) : (
                /* TAB B: ASSIGN RANKS & WINNERS INSIDE MATCH */
                <div className={`${cardCls} p-4 sm:p-5 space-y-4 text-xs`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                        ASSIGN USER RANKS &amp; WINNERS
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400">
                        Select verified players from this match to assign their Rank (#1, #2, #3...), Kills, Points, and Prize. Leaderboard &amp; player stats update automatically.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {matchParticipants.filter(p => p.payment_status === 'approved').length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const active = matchParticipants.filter(p => p.payment_status === 'approved');
                            const existingUids = new Set(inspectorResultsEntries.map(r => r.user_id).filter(Boolean));
                            const filled = inspectorResultsEntries.filter(r => r.user_id || String(r.player_name || '').trim());
                            const prizePool = Number(inspectedMatch.prize_pool || 0);
                            const toAdd = active
                              .filter(p => !existingUids.has(p.user_id))
                              .map((p, i) => {
                                const rNum = filled.length + i + 1;
                                const defaultPrize = getConfiguredPrizeForRank(inspectedMatch, rNum);
                                return {
                                  rank: rNum,
                                  user_id: p.user_id,
                                  player_name: p.free_fire_ign || p.username || 'Player',
                                  kills: 0,
                                  placement_points: getDefaultPlacementPoints(rNum),
                                  prize_amount: defaultPrize,
                                  notes: ''
                                };
                              });
                            if (toAdd.length > 0) {
                              setInspectorResultsEntries([...filled, ...toAdd]);
                            }
                          }}
                          className="px-3 py-1.5 bg-orange-500/15 text-orange-600 dark:text-orange-400 hover:bg-orange-500 hover:text-white rounded-lg font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Load Joined Players</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const nextRank = inspectorResultsEntries.length + 1;
                          setInspectorResultsEntries([
                            ...inspectorResultsEntries,
                            {
                              rank: nextRank,
                              user_id: '',
                              player_name: '',
                              kills: 0,
                              placement_points: getDefaultPlacementPoints(nextRank),
                              prize_amount: getConfiguredPrizeForRank(inspectedMatch, nextRank),
                              notes: ''
                            }
                          ]);
                        }}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-slate-800 dark:text-slate-200 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Rank Row</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Match Status After Save:</label>
                    <select
                      value={inspectorMatchStatus}
                      onChange={e => setInspectorMatchStatus(e.target.value)}
                      className={`${inputCls} w-auto`}
                    >
                      <option value="Completed">Completed</option>
                      <option value="Live">Live</option>
                      <option value="Registration Open">Registration Open</option>
                    </select>
                  </div>

                  <div className="space-y-2.5">
                    {inspectorResultsEntries.map((resItem, idx) => {
                      const totalPts = Number(resItem.kills || 0) + Number(resItem.placement_points || 0);
                      return (
                        <div
                          key={idx}
                          className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2.5"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                            <div className="sm:col-span-5">
                              <span className="text-[10px] text-slate-500 uppercase block mb-0.5">
                                Pick Joined Player {resItem.user_id ? '✓ Linked' : '(Optional)'}
                              </span>
                              <select
                                value={resItem.user_id || ''}
                                onChange={e => {
                                  const selectedUid = e.target.value;
                                  const updated = [...inspectorResultsEntries];
                                  if (!selectedUid) {
                                    updated[idx] = { ...updated[idx], user_id: '' };
                                  } else {
                                    const found = matchParticipants.find(mp => mp.user_id === selectedUid);
                                    updated[idx] = {
                                      ...updated[idx],
                                      user_id: selectedUid,
                                      player_name: found ? (found.free_fire_ign || found.username) : updated[idx].player_name
                                    };
                                  }
                                  setInspectorResultsEntries(updated);
                                }}
                                className={inputCls}
                              >
                                <option value="">-- Custom / Manual Player --</option>
                                {matchParticipants
                                  .filter(mp => mp.payment_status === 'approved')
                                  .map(mp => (
                                    <option key={mp.registration_id} value={mp.user_id}>
                                      Slot #{mp.slot_number} — {mp.free_fire_ign || mp.username} (UID: {mp.free_fire_uid || 'N/A'})
                                    </option>
                                  ))}
                              </select>
                            </div>

                            <div className="sm:col-span-4">
                              <span className="text-[10px] text-slate-500 uppercase block mb-0.5">Player IGN / Name</span>
                              <input
                                type="text"
                                placeholder="Player IGN"
                                value={resItem.player_name}
                                onChange={e => {
                                  const updated = [...inspectorResultsEntries];
                                  updated[idx] = { ...updated[idx], player_name: e.target.value };
                                  setInspectorResultsEntries(updated);
                                }}
                                className={inputCls}
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <span className="text-[10px] text-slate-500 uppercase block mb-0.5">Total Pts</span>
                              <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono font-bold text-orange-600 dark:text-orange-400">
                                {totalPts} PTS
                              </div>
                            </div>

                            <div className="sm:col-span-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => setInspectorResultsEntries(inspectorResultsEntries.filter((_, i) => i !== idx))}
                                title="Remove row"
                                className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase">Rank #</span>
                              <input
                                type="number"
                                min={1}
                                max={200}
                                value={resItem.rank}
                                onChange={e => {
                                  const updated = [...inspectorResultsEntries];
                                  updated[idx] = {
                                    ...updated[idx],
                                    rank: e.target.value === '' ? '' : parseInt(e.target.value, 10)
                                  };
                                  setInspectorResultsEntries(updated);
                                }}
                                className={`${inputCls} font-mono font-bold`}
                              />
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase">Kills</span>
                              <input
                                type="number"
                                min={0}
                                value={resItem.kills}
                                onChange={e => {
                                  const updated = [...inspectorResultsEntries];
                                  updated[idx] = {
                                    ...updated[idx],
                                    kills: e.target.value === '' ? '' : parseInt(e.target.value, 10)
                                  };
                                  setInspectorResultsEntries(updated);
                                }}
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase">Place Pts</span>
                              <input
                                type="number"
                                min={0}
                                value={resItem.placement_points}
                                onChange={e => {
                                  const updated = [...inspectorResultsEntries];
                                  updated[idx] = {
                                    ...updated[idx],
                                    placement_points: e.target.value === '' ? '' : parseInt(e.target.value, 10)
                                  };
                                  setInspectorResultsEntries(updated);
                                }}
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 uppercase">Prize (₹)</span>
                              <input
                                type="number"
                                min={0}
                                value={resItem.prize_amount}
                                onChange={e => {
                                  const updated = [...inspectorResultsEntries];
                                  updated[idx] = {
                                    ...updated[idx],
                                    prize_amount: e.target.value === '' ? '' : parseInt(e.target.value, 10)
                                  };
                                  setInspectorResultsEntries(updated);
                                }}
                                className={`${inputCls} text-emerald-600 dark:text-emerald-400 font-bold`}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="sticky bottom-[4.5rem] md:bottom-3 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg">
                    <SpringActionButton
                      type="button"
                      onClick={handleSaveInspectorResults}
                      status={inspectorResultsSaveStatus}
                      idleLabel="Confirm & Publish Ranks & Winners"
                      loadingLabel="Publishing Ranks..."
                      successLabel="Ranks Published!"
                      className="w-full"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4B: ROOM ID & SCHEDULE */}
          {matchSubTab === 'rooms' && (
            <div className="space-y-4">
              {roomMessage && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{roomMessage}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Match:</span>
                {tournaments.map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTournamentForRoom(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-gaming font-bold transition-all ${
                      selectedTournamentForRoom?.id === t.id
                        ? 'bg-orange-500 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {t.title}
                  </button>
                ))}
              </div>

              {selectedTournamentForRoom && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form onSubmit={handleSaveRoom} className={`${cardCls} lg:col-span-7 p-5 space-y-4 text-xs`}>
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                      <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                        ROOM CREDENTIALS & IST TIME
                      </h3>
                      <span className="font-mono text-orange-600 dark:text-orange-400">IST</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Room ID
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 8492041"
                          value={roomIdInput}
                          onChange={e => setRoomIdInput(e.target.value)}
                          className={`${inputCls} font-mono text-sm`}
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Room Password
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. FLAXY99"
                          value={roomPassInput}
                          onChange={e => setRoomPassInput(e.target.value)}
                          className={`${inputCls} font-mono text-sm`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Room Opens
                        </label>
                        <input
                          type="datetime-local"
                          required
                          value={roomOpenTime}
                          onChange={e => setRoomOpenTime(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Match Starts
                        </label>
                        <input
                          type="datetime-local"
                          required
                          value={roomMatchTime}
                          onChange={e => setRoomMatchTime(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Room Closes
                        </label>
                        <input
                          type="datetime-local"
                          required
                          value={roomCloseTime}
                          onChange={e => setRoomCloseTime(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Status
                      </label>
                      <select
                        value={roomStatus}
                        onChange={e => setRoomStatus(e.target.value)}
                        className={inputCls}
                      >
                        <option value="scheduled">Scheduled (Locked)</option>
                        <option value="open">Open (Visible to Approved Players)</option>
                        <option value="live">Live</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>

                    <div className="sticky bottom-[4.5rem] md:bottom-3 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg">
                      <SpringActionButton
                        type="submit"
                        status={roomSaveStatus}
                        idleLabel="Confirm & Save Room Credentials"
                        loadingLabel="Saving Room..."
                        successLabel="Room Saved & Confirmed!"
                        className="w-full"
                      />
                    </div>
                  </form>

                  <div className={`${cardCls} lg:col-span-5 p-5 space-y-4 text-xs`}>
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800 font-gaming font-bold text-base text-amber-600 dark:text-amber-400">
                      <RotateCcw className="w-4 h-4" />
                      <span>RESCHEDULE & NOTIFY</span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">
                      Update timings above, add an optional note, and send an alert to registered players.
                    </p>
                    <textarea
                      rows={3}
                      placeholder="Reason (optional)"
                      value={rescheduleReason}
                      onChange={e => setRescheduleReason(e.target.value)}
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={handleRescheduleMatch}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-gaming font-bold text-xs rounded-xl"
                    >
                      SEND RESCHEDULE ALERT
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4C: RESULTS ENTRY */}
          {matchSubTab === 'results' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Match:</span>
                {tournaments.map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTournamentForResults(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-gaming font-bold transition-all ${
                      selectedTournamentForResults?.id === t.id
                        ? 'bg-orange-500 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {t.title}
                  </button>
                ))}
              </div>

              {selectedTournamentForResults && (
                <div className={`${cardCls} p-5 space-y-4`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                        WINNERS &amp; RANKS ({selectedTournamentForResults.title})
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        {resultsTabParticipants.length} registered players loaded — pick players directly to link rank &amp; leaderboard stats.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {resultsTabParticipants.filter(p => p.payment_status === 'approved').length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const active = resultsTabParticipants.filter(p => p.payment_status === 'approved');
                            const existingUids = new Set(resultsEntries.map(r => r.user_id).filter(Boolean));
                            const filled = resultsEntries.filter(r => r.user_id || String(r.player_name || '').trim());
                            const prizePool = Number(selectedTournamentForResults.prize_pool || 0);
                            const toAdd = active
                              .filter(p => !existingUids.has(p.user_id))
                              .map((p, i) => {
                                const rNum = filled.length + i + 1;
                                const defaultPrize = getConfiguredPrizeForRank(selectedTournamentForResults, rNum);
                                return {
                                  rank: rNum,
                                  user_id: p.user_id,
                                  player_name: p.free_fire_ign || p.username || 'Player',
                                  kills: 0,
                                  placement_points: getDefaultPlacementPoints(rNum),
                                  prize_amount: defaultPrize
                                };
                              });
                            if (toAdd.length > 0) setResultsEntries([...filled, ...toAdd]);
                          }}
                          className="px-3 py-1.5 bg-orange-500/15 text-orange-600 dark:text-orange-400 hover:bg-orange-500 hover:text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" /> Load Players
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const nextRank = resultsEntries.length + 1;
                          setResultsEntries([
                            ...resultsEntries,
                            {
                              rank: nextRank,
                              user_id: '',
                              player_name: '',
                              kills: 0,
                              placement_points: getDefaultPlacementPoints(nextRank),
                              prize_amount: getConfiguredPrizeForRank(selectedTournamentForResults, nextRank)
                            }
                          ]);
                        }}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 rounded-lg flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Row
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {resultsEntries.map((resItem, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-xs"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                          <div className="sm:col-span-6">
                            <span className="text-[10px] text-slate-500 uppercase block mb-0.5">
                              Joined Player {resItem.user_id ? '✓ Linked' : '(Optional)'}
                            </span>
                            <select
                              value={resItem.user_id || ''}
                              onChange={e => {
                                const selectedUid = e.target.value;
                                const updated = [...resultsEntries];
                                if (!selectedUid) {
                                  updated[idx] = { ...updated[idx], user_id: '' };
                                } else {
                                  const found = resultsTabParticipants.find(mp => mp.user_id === selectedUid);
                                  updated[idx] = {
                                    ...updated[idx],
                                    user_id: selectedUid,
                                    player_name: found ? (found.free_fire_ign || found.username) : updated[idx].player_name
                                  };
                                }
                                setResultsEntries(updated);
                              }}
                              className={inputCls}
                            >
                              <option value="">-- Custom / Manual Player --</option>
                              {resultsTabParticipants.map(mp => (
                                <option key={mp.registration_id} value={mp.user_id}>
                                  Slot #{mp.slot_number} — {mp.free_fire_ign || mp.username} (UID: {mp.free_fire_uid || 'N/A'})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-5">
                            <span className="text-[10px] text-slate-500 uppercase block mb-0.5">Player IGN</span>
                            <input
                              type="text"
                              placeholder="IGN"
                              value={resItem.player_name}
                              onChange={e => {
                                const updated = [...resultsEntries];
                                updated[idx] = { ...updated[idx], player_name: e.target.value };
                                setResultsEntries(updated);
                              }}
                              className={inputCls}
                            />
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => setResultsEntries(resultsEntries.filter((_, i) => i !== idx))}
                              className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase">Rank</span>
                            <input
                              type="number"
                              min={1}
                              value={resItem.rank}
                              onChange={e => {
                                const updated = [...resultsEntries];
                                updated[idx] = { ...updated[idx], rank: e.target.value === '' ? '' : parseInt(e.target.value, 10) };
                                setResultsEntries(updated);
                              }}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase">Kills</span>
                            <input
                              type="number"
                              min={0}
                              value={resItem.kills}
                              onChange={e => {
                                const updated = [...resultsEntries];
                                updated[idx] = { ...updated[idx], kills: e.target.value === '' ? '' : parseInt(e.target.value, 10) };
                                setResultsEntries(updated);
                              }}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase">Place Pts</span>
                            <input
                              type="number"
                              min={0}
                              value={resItem.placement_points}
                              onChange={e => {
                                const updated = [...resultsEntries];
                                updated[idx] = {
                                  ...updated[idx],
                                  placement_points: e.target.value === '' ? '' : parseInt(e.target.value, 10)
                                };
                                setResultsEntries(updated);
                              }}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase">Prize (₹)</span>
                            <input
                              type="number"
                              min={0}
                              value={resItem.prize_amount}
                              onChange={e => {
                                const updated = [...resultsEntries];
                                updated[idx] = {
                                  ...updated[idx],
                                  prize_amount: e.target.value === '' ? '' : parseInt(e.target.value, 10)
                                };
                                setResultsEntries(updated);
                              }}
                              className={`${inputCls} text-emerald-600 dark:text-emerald-400 font-bold`}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="sticky bottom-[4.5rem] md:bottom-3 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg">
                    <SpringActionButton
                      type="button"
                      onClick={handleSaveResults}
                      status={resultsSaveStatus}
                      idleLabel="Confirm & Publish Results"
                      loadingLabel="Publishing Results..."
                      successLabel="Results Published!"
                      className="w-full"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. SETTINGS & MORE (All existing features preserved) */}
      {/* ========================================================= */}
      {primaryTab === 'more' && canMore && (
        <div className="space-y-5">
          {/* Sub-tab bar */}
          <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            {[
              { id: 'settings' as MoreSubTab, label: 'Site, QR, Social & About', icon: Settings, show: isSuperAdmin },
              {
                id: 'tickets' as MoreSubTab,
                label: `Support Desk (${stats.openTickets || 0})`,
                icon: MessageSquare,
                show: canSupport
              },
              { id: 'cms' as MoreSubTab, label: 'CMS Pages', icon: FileText, show: canContent },
              { id: 'menus_home' as MoreSubTab, label: 'Menus & Home', icon: Menu, show: canContent },
              { id: 'faqs_alerts' as MoreSubTab, label: 'Notifications & FAQs', icon: Bell, show: canContent || canSupport || isSuperAdmin },
              { id: 'media_logs' as MoreSubTab, label: 'Media & Logs', icon: ImageIcon, show: canContent || isSuperAdmin }
            ]
              .filter(s => s.show)
              .map(sub => {
                const Icon = sub.icon;
                const active = moreSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => setMoreSubTab(sub.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-gaming font-bold flex items-center gap-1.5 transition-all ${
                      active
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
          </div>

          {/* 5A: SETTINGS, UPI QR & SOCIAL LINKS */}
          {moreSubTab === 'settings' && isSuperAdmin && (
            <form onSubmit={handleSaveSettings} className={`${cardCls} p-5 sm:p-6 space-y-5 text-xs`}>
              <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-gaming font-bold text-lg text-slate-900 dark:text-white">
                  SITE SETTINGS, UPI QR & SOCIAL LINKS
                </h3>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Configure site name, UPI ID, QR scanner image, support WhatsApp/email, and channel links.
                </p>
              </div>

              {settingsSaved && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 rounded-xl font-semibold">
                  Settings saved permanently!
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Website Name
                  </label>
                  <input
                    type="text"
                    value={settings.site_name || ''}
                    onChange={e => setSettings(prev => ({ ...prev, site_name: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Official UPI ID
                  </label>
                  <input
                    type="text"
                    value={settings.upi_id || ''}
                    onChange={e => setSettings(prev => ({ ...prev, upi_id: e.target.value }))}
                    placeholder="flaxy.esports@icici"
                    className={`${inputCls} font-mono text-orange-600 dark:text-orange-400`}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Support WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={settings.whatsapp_number || ''}
                    onChange={e => setSettings(prev => ({ ...prev, whatsapp_number: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className={`${inputCls} font-mono text-emerald-600 dark:text-emerald-400`}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    WhatsApp Chat URL
                  </label>
                  <input
                    type="url"
                    value={settings.whatsapp_url || ''}
                    onChange={e => setSettings(prev => ({ ...prev, whatsapp_url: e.target.value }))}
                    placeholder="https://wa.me/919876543210"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Support Email
                  </label>
                  <input
                    type="email"
                    value={settings.support_email || ''}
                    onChange={e => setSettings(prev => ({ ...prev, support_email: e.target.value }))}
                    placeholder="support@flaxy.gg"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Support Phone
                  </label>
                  <input
                    type="text"
                    value={settings.contact_phone || ''}
                    onChange={e => setSettings(prev => ({ ...prev, contact_phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className={inputCls}
                  />
                </div>

                {/* Payment QR */}
                <div className="sm:col-span-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-orange-500" />
                      Payment UPI Scanner (QR)
                    </label>
                    {settings.payment_qr_url && (
                      <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 rounded text-[10px] font-bold">
                        QR Active
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="flex-1 w-full space-y-2.5">
                      <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl cursor-pointer text-slate-800 dark:text-slate-200 font-semibold">
                        <Upload className="w-4 h-4 text-orange-500" />
                        <span>Upload QR Photo</span>
                        <input type="file" accept="image/*" onChange={handleQrFileUpload} className="hidden" />
                      </label>
                      <input
                        type="url"
                        value={settings.payment_qr_url || ''}
                        onChange={e => setSettings(prev => ({ ...prev, payment_qr_url: e.target.value }))}
                        placeholder="Or paste QR image URL..."
                        className={inputCls}
                      />
                    </div>
                    <div className="w-28 h-28 rounded-xl bg-white p-2 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                      {settings.payment_qr_url ? (
                        <img
                          src={settings.payment_qr_url}
                          alt="Payment QR Preview"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400 text-center">No QR</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Social Links */}
                <div className="sm:col-span-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 font-gaming font-bold text-sm text-slate-900 dark:text-white">
                    <Share2 className="w-4 h-4 text-orange-500" />
                    <span>SOCIAL LINKS (YOUTUBE, INSTAGRAM, DISCORD, TELEGRAM)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-red-600 dark:text-red-400 mb-1">
                        YouTube Channel Link / @handle
                      </label>
                      <input
                        type="text"
                        value={settings.social_youtube || ''}
                        onChange={e => setSettings(prev => ({ ...prev, social_youtube: e.target.value }))}
                        placeholder="https://youtube.com/@flaxyesports"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-pink-600 dark:text-pink-400 mb-1">
                        Instagram Link / Username
                      </label>
                      <input
                        type="text"
                        value={settings.social_instagram || ''}
                        onChange={e => setSettings(prev => ({ ...prev, social_instagram: e.target.value }))}
                        placeholder="https://instagram.com/flaxy_esports"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                        Discord Server / Invite Link
                      </label>
                      <input
                        type="text"
                        value={settings.social_discord || ''}
                        onChange={e => setSettings(prev => ({ ...prev, social_discord: e.target.value }))}
                        placeholder="https://discord.gg/flaxy"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-sky-600 dark:text-sky-400 mb-1">
                        Telegram Channel Link
                      </label>
                      <input
                        type="text"
                        value={settings.social_telegram || ''}
                        onChange={e => setSettings(prev => ({ ...prev, social_telegram: e.target.value }))}
                        placeholder="https://t.me/flaxyesports"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>

                {/* About the Founder Editor & Photo Upload */}
                <div className="sm:col-span-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-gaming font-bold text-sm text-slate-900 dark:text-white">
                      <User className="w-4 h-4 text-orange-500" />
                      <span>ABOUT THE FOUNDER PAGE &amp; PHOTO (VISIBLE TO ALL USERS)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('about')}
                      className="px-2.5 py-1 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-500/25 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open About Page</span>
                    </button>
                  </div>

                  {/* Founder Photo Upload + Live Preview */}
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 border-2 border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
                      {settings.founder_photo_url ? (
                        <img
                          src={getSafeImageUrl(settings.founder_photo_url, '')}
                          alt={settings.founder_name || 'Founder Photo Preview'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-9 h-9 text-white" />
                      )}
                    </div>

                    <div className="flex-1 w-full space-y-2.5">
                      <div className="flex flex-wrap gap-2">
                        <label className="flex-1 min-w-[160px] flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl cursor-pointer text-slate-800 dark:text-slate-200 font-semibold">
                          <Upload className="w-4 h-4 text-orange-500" />
                          <span>Upload Founder Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFounderPhotoUpload}
                            className="hidden"
                          />
                        </label>
                        {settings.founder_photo_url && (
                          <button
                            type="button"
                            onClick={() => setSettings(prev => ({ ...prev, founder_photo_url: '' }))}
                            className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/25 rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Trash className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={settings.founder_photo_url || ''}
                        onChange={e => setSettings(prev => ({ ...prev, founder_photo_url: e.target.value }))}
                        placeholder="Or paste Founder photo URL / Google Drive link..."
                        className={inputCls}
                      />
                    </div>
                  </div>

                  {/* Founder Text Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Founder Name
                      </label>
                      <input
                        type="text"
                        value={settings.founder_name || ''}
                        onChange={e => setSettings(prev => ({ ...prev, founder_name: e.target.value }))}
                        placeholder="Ankush Sharma"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Role
                      </label>
                      <input
                        type="text"
                        value={settings.founder_role || ''}
                        onChange={e => setSettings(prev => ({ ...prev, founder_role: e.target.value }))}
                        placeholder="Founder & Developer of Vlexa"
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Profession
                      </label>
                      <input
                        type="text"
                        value={settings.founder_profession || ''}
                        onChange={e => setSettings(prev => ({ ...prev, founder_profession: e.target.value }))}
                        placeholder="Self-taught Aspiring Full-Stack Developer"
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        About Description / Bio
                      </label>
                      <textarea
                        rows={3}
                        value={settings.founder_bio || ''}
                        onChange={e => setSettings(prev => ({ ...prev, founder_bio: e.target.value }))}
                        placeholder="Describe your work and Vlexa platform..."
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-blue-600 dark:text-blue-400 mb-1">
                        LinkedIn URL
                      </label>
                      <input
                        type="text"
                        value={settings.founder_linkedin || ''}
                        onChange={e => setSettings(prev => ({ ...prev, founder_linkedin: e.target.value }))}
                        placeholder="https://www.linkedin.com/in/ankush-sharma-4a9911414/"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        GitHub URL
                      </label>
                      <input
                        type="text"
                        value={settings.founder_github || ''}
                        onChange={e => setSettings(prev => ({ ...prev, founder_github: e.target.value }))}
                        placeholder="https://github.com/ankush866"
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-orange-600 dark:text-orange-400 mb-1">
                        Official Platform Website URL
                      </label>
                      <input
                        type="text"
                        value={settings.founder_website || ''}
                        onChange={e => setSettings(prev => ({ ...prev, founder_website: e.target.value }))}
                        placeholder="https://ff-tunrament-4.onrender.com/"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="sticky bottom-[4.5rem] md:bottom-3 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg">
                <SpringActionButton
                  type="submit"
                  status={settingsSaveStatus}
                  idleLabel="Confirm & Save Settings, Social & About Page"
                  loadingLabel="Saving & Confirming..."
                  successLabel="Confirmed & Saved!"
                  className="w-full"
                />
              </div>
            </form>
          )}

          {/* 5B: SUPPORT DESK */}
          {moreSubTab === 'tickets' && canSupport && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start text-xs">
              <div className={`${cardCls} lg:col-span-5 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden`}>
                <div className="p-3.5 font-gaming font-bold text-sm text-slate-900 dark:text-white">
                  PLAYER TICKETS ({adminTickets.length})
                </div>
                {adminTickets.length === 0 ? (
                  <div className="p-6 text-center text-slate-500">No support tickets found.</div>
                ) : (
                  adminTickets.map(t => (
                    <button
                      key={t.id}
                      onClick={() => handleOpenAdminTicket(t)}
                      className={`w-full p-3.5 text-left transition-colors ${
                        activeAdminTicket?.id === t.id
                          ? 'bg-orange-500/10'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-white truncate">{t.subject}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                            t.status === 'closed'
                              ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              : t.status === 'answered'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        @{t.username || `User #${t.user_id}`} • {t.ticket_code}
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className={`${cardCls} lg:col-span-7 p-5 space-y-4`}>
                {activeAdminTicket ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <h4 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                          {activeAdminTicket.subject}
                        </h4>
                        <div className="text-[11px] text-slate-500">
                          From @{activeAdminTicket.username || activeAdminTicket.user_id} • {activeAdminTicket.category}
                        </div>
                      </div>
                      <select
                        value={activeAdminTicket.status}
                        onChange={e => handleUpdateTicketStatus(activeAdminTicket.id, e.target.value)}
                        className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                      >
                        <option value="open">Open</option>
                        <option value="answered">Answered</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      {activeAdminTicket.message}
                    </div>

                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {ticketReplies.map(r => (
                        <div
                          key={r.id}
                          className={`p-3 rounded-xl text-xs ${
                            r.sender_role !== 'user'
                              ? 'bg-orange-500/10 border border-orange-500/20'
                              : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <div className="font-bold text-slate-900 dark:text-white mb-0.5">
                            {r.sender_name || r.sender_role}
                          </div>
                          <div className="text-slate-700 dark:text-slate-300">{r.message}</div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write reply to player..."
                        value={ticketReplyText}
                        onChange={e => setTicketReplyText(e.target.value)}
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() => handleAdminTicketReply(activeAdminTicket.id)}
                        className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl flex items-center gap-1.5 shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Reply</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="py-12 text-center text-slate-500">
                    Select a ticket on the left to view & reply.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5C: CMS PAGES */}
          {moreSubTab === 'cms' && canContent && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                    CMS POLICY & CUSTOM PAGES
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Edit policy pages or add custom pages.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingPage({
                      title: '',
                      slug: '',
                      content: '<h2>Heading</h2><p>Page content here...</p>',
                      meta_title: '',
                      meta_description: '',
                      is_published: 1
                    });
                    setShowPageModal(true);
                  }}
                  className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-white font-gaming font-bold text-xs rounded-xl flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Page</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {pages.map(page => (
                  <div
                    key={page.id}
                    className={`${cardCls} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-gaming font-bold text-sm text-slate-900 dark:text-white">
                          {page.title}
                        </span>
                        <span className="font-mono text-[11px] text-orange-600 dark:text-orange-400">
                          /page/{page.slug}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${
                            page.is_published
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {page.is_published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        v{page.version || 1} • {formatISTDateTime(page.updated_at)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => onNavigate('page', { slug: page.slug })}
                        className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg"
                        title="View Page"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleViewVersions(page.id)}
                        className="p-2 bg-slate-100 dark:bg-slate-800 text-amber-600 dark:text-amber-400 rounded-lg"
                        title="History"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          const full = await apiRequest(`/cms/pages/${page.slug}`);
                          setEditingPage(full.page);
                          setShowPageModal(true);
                        }}
                        className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {showPageModal && editingPage && (
                <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-4">
                  <div className="w-full max-w-2xl max-h-[90dvh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                    <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <h3 className="font-gaming font-bold text-lg text-slate-900 dark:text-white truncate pr-2">
                        {editingPage.id ? `EDIT: ${editingPage.title}` : 'NEW PAGE'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => { setShowPageModal(false); setPageSaveStatus('idle'); }}
                        className="text-slate-500 px-2 py-1 cursor-pointer shrink-0"
                      >
                        ✕
                      </button>
                    </div>

                    <form id="admin-cms-page-form" onSubmit={handleSavePage} className="flex-1 min-h-0 flex flex-col text-xs">
                      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] p-4 sm:p-5 pb-8 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            required
                            value={editingPage.title}
                            onChange={e => setEditingPage({ ...editingPage, title: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            URL Slug
                          </label>
                          <input
                            type="text"
                            required
                            disabled={editingPage.is_system}
                            value={editingPage.slug}
                            onChange={e => setEditingPage({ ...editingPage, slug: e.target.value })}
                            className={`${inputCls} font-mono disabled:opacity-50`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          HTML Content
                        </label>
                        <textarea
                          rows={10}
                          required
                          value={editingPage.content}
                          onChange={e => setEditingPage({ ...editingPage, content: e.target.value })}
                          className={`${inputCls} font-mono`}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            SEO Meta Title
                          </label>
                          <input
                            type="text"
                            value={editingPage.meta_title || ''}
                            onChange={e => setEditingPage({ ...editingPage, meta_title: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Status
                          </label>
                          <select
                            value={editingPage.is_published ? 1 : 0}
                            onChange={e =>
                              setEditingPage({ ...editingPage, is_published: parseInt(e.target.value, 10) })
                            }
                            className={inputCls}
                          >
                            <option value={1}>Published</option>
                            <option value={0}>Draft</option>
                          </select>
                        </div>
                      </div>
                      </div>

                      {/* Always-Visible Pinned Confirm & Publish Footer */}
                      <div className="shrink-0 px-4 sm:px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => { setShowPageModal(false); setPageSaveStatus('idle'); }}
                          className="flex-1 min-h-[46px] py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
                        >
                          Cancel
                        </button>
                        <SpringActionButton
                          type="submit"
                          form="admin-cms-page-form"
                          status={pageSaveStatus}
                          idleLabel="Confirm & Save & Publish"
                          loadingLabel="Publishing..."
                          successLabel="Published & Confirmed!"
                          className="flex-[2]"
                        />
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {showVersionsDrawer && (
                <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-4">
                  <div className="w-full max-w-lg max-h-[90dvh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                    <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
                      <h4 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                        VERSION HISTORY
                      </h4>
                      <button onClick={() => setShowVersionsDrawer(false)} className="text-slate-500 px-2 py-1 cursor-pointer">
                        ✕
                      </button>
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-5 space-y-2.5">
                      {pageVersions.map(v => (
                        <div
                          key={v.id}
                          className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              v{v.version_num} • {v.title}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {v.edited_by_admin_name} • {formatISTDateTime(v.created_at)}
                            </div>
                          </div>
                          <button
                            onClick={() => handleRestoreVersion(v.page_id, v.version_num)}
                            className="px-3 py-1.5 bg-amber-500 text-slate-950 font-bold rounded-lg cursor-pointer"
                          >
                            Restore
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5D: MENUS & HOMEPAGE */}
          {moreSubTab === 'menus_home' && canContent && (
            <div className="space-y-6 text-xs">
              <div className={`${cardCls} p-5 space-y-3`}>
                <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                  NAVIGATION LINKS
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    placeholder="Label"
                    value={newNavLabel}
                    onChange={e => setNewNavLabel(e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="URL (/page/rules)"
                    value={newNavUrl}
                    onChange={e => setNewNavUrl(e.target.value)}
                    className={inputCls}
                  />
                  <select
                    value={newNavFooter ? 1 : 0}
                    onChange={e => setNewNavFooter(e.target.value === '1')}
                    className={inputCls}
                  >
                    <option value={0}>Header</option>
                    <option value={1}>Footer</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newNavLabel || !newNavUrl) return;
                      await apiRequest('/cms/navigation', {
                        method: 'POST',
                        body: JSON.stringify({
                          label: newNavLabel,
                          url: newNavUrl,
                          is_footer: newNavFooter ? 1 : 0
                        })
                      });
                      setNewNavLabel('');
                      setNewNavUrl('');
                      apiRequest<{ items: any[] }>('/cms/navigation').then(res => setNavItems(res.items || []));
                    }}
                    className="py-2 bg-orange-500 hover:bg-orange-600 text-white font-gaming font-bold rounded-xl"
                  >
                    Add Link
                  </button>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {navItems.map(item => (
                    <div key={item.id} className="p-3 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{item.label}</span>
                        <span className="font-mono text-slate-500 ml-2">({item.url})</span>
                        <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-orange-600 dark:text-orange-400">
                          {item.is_footer ? 'Footer' : 'Header'}
                        </span>
                      </div>
                      <button
                        onClick={async () => {
                          await apiRequest(`/cms/navigation/${item.id}`, { method: 'DELETE' });
                          apiRequest<{ items: any[] }>('/cms/navigation').then(res => setNavItems(res.items || []));
                        }}
                        className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${cardCls} p-5 space-y-3`}>
                <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                  HOMEPAGE SECTIONS
                </h3>
                <div className="space-y-2">
                  {sections.map(sec => (
                    <div
                      key={sec.id}
                      className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{sec.title}</div>
                        <div className="text-[11px] text-slate-500">{sec.subtitle}</div>
                      </div>
                      <button
                        onClick={async () => {
                          await apiRequest(`/cms/homepage-sections/${sec.id}`, {
                            method: 'PUT',
                            body: JSON.stringify({ ...sec, is_enabled: sec.is_enabled ? 0 : 1 })
                          });
                          apiRequest<{ sections: any[] }>('/cms/homepage-sections').then(res =>
                            setSections(res.sections || [])
                          );
                        }}
                        className={`px-3 py-1.5 rounded-lg font-bold ${
                          sec.is_enabled
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {sec.is_enabled ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5E: FAQs & ANNOUNCEMENTS */}
          {moreSubTab === 'faqs_alerts' && canContent && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
              {/* FAQs */}
              <div className={`${cardCls} p-5 space-y-3`}>
                <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-orange-500" />
                  <span>FAQ MANAGER</span>
                </h3>
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Category (General, Payments...)"
                    value={newFaqCat}
                    onChange={e => setNewFaqCat(e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Question"
                    value={newFaqQ}
                    onChange={e => setNewFaqQ(e.target.value)}
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    placeholder="Answer"
                    value={newFaqA}
                    onChange={e => setNewFaqA(e.target.value)}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newFaqQ || !newFaqA) return;
                      await apiRequest('/admin/faqs', {
                        method: 'POST',
                        body: JSON.stringify({ category: newFaqCat, question: newFaqQ, answer: newFaqA })
                      });
                      setNewFaqQ('');
                      setNewFaqA('');
                      apiRequest<{ faqs: any[] }>('/admin/faqs').then(r => setFaqs(r.faqs || []));
                    }}
                    className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl"
                  >
                    Add FAQ
                  </button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pt-2">
                  {faqs.map(f => (
                    <div
                      key={f.id}
                      className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{f.question}</div>
                        <div className="text-slate-500 mt-0.5">{f.answer}</div>
                      </div>
                      <button
                        onClick={async () => {
                          await apiRequest(`/admin/faqs/${f.id}`, { method: 'DELETE' });
                          apiRequest<{ faqs: any[] }>('/admin/faqs').then(r => setFaqs(r.faqs || []));
                        }}
                        className="p-1 text-red-500 hover:bg-red-500/10 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Broadcast Notification to All Users + Announcements */}
              <div className={`${cardCls} p-5 space-y-5`}>
                {/* Direct Push / Bell Notification Sender */}
                <div className="space-y-2.5 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Send className="w-4 h-4 text-orange-500" />
                    <span>SEND NOTIFICATION TO ALL USERS</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Notification sent here appears instantly in the top Notification Bell for every registered player.
                  </p>
                  {notifStatusMsg && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-semibold">
                      {notifStatusMsg}
                    </div>
                  )}
                  <input
                    type="text"
                    maxLength={160}
                    placeholder="Notification Title (e.g. New Room ID Live!)"
                    value={notifTitle}
                    onChange={e => setNotifTitle(e.target.value)}
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    maxLength={1000}
                    placeholder="Notification Message for all players..."
                    value={notifMessage}
                    onChange={e => setNotifMessage(e.target.value)}
                    className={inputCls}
                  />
                  <select
                    value={notifType}
                    onChange={e => setNotifType(e.target.value)}
                    className={inputCls}
                  >
                    <option value="system">System Alert</option>
                    <option value="tournament">Match / Tournament Update</option>
                    <option value="payment">Payment / Payout Update</option>
                  </select>
                  <button
                    type="button"
                    disabled={notifSending}
                    onClick={async () => {
                      if (!notifTitle.trim() || !notifMessage.trim()) {
                        alert('Please enter both Title and Message.');
                        return;
                      }
                      setNotifSending(true);
                      setNotifStatusMsg(null);
                      try {
                        const res = await apiRequest<{ success: boolean; sentCount: number }>(
                          '/admin/notifications/broadcast',
                          {
                            method: 'POST',
                            body: JSON.stringify({
                              title: notifTitle.trim(),
                              message: notifMessage.trim(),
                              type: notifType
                            })
                          }
                        );
                        setNotifTitle('');
                        setNotifMessage('');
                        setNotifStatusMsg(`Notification delivered to ${res.sentCount} users!`);
                        setTimeout(() => setNotifStatusMsg(null), 5000);
                      } catch (err: any) {
                        alert(err.message || 'Failed to send notification.');
                      } finally {
                        setNotifSending(false);
                      }
                    }}
                    className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-gaming font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{notifSending ? 'Sending...' : 'Send Notification to All Users'}</span>
                  </button>
                </div>

                <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-orange-500" />
                  <span>ANNOUNCEMENT BANNERS</span>
                </h3>
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Title"
                    value={newAnnTitle}
                    onChange={e => setNewAnnTitle(e.target.value)}
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    placeholder="Banner message"
                    value={newAnnContent}
                    onChange={e => setNewAnnContent(e.target.value)}
                    className={inputCls}
                  />
                  <select
                    value={newAnnType}
                    onChange={e => setNewAnnType(e.target.value)}
                    className={inputCls}
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="success">Success</option>
                  </select>
                  <label className="flex items-center gap-2 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={annNotifyAll}
                      onChange={e => setAnnNotifyAll(e.target.checked)}
                      className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                    />
                    <span>Also send bell notification to all users</span>
                  </label>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newAnnTitle || !newAnnContent) return;
                      await apiRequest('/admin/announcements', {
                        method: 'POST',
                        body: JSON.stringify({
                          title: newAnnTitle,
                          content: newAnnContent,
                          banner_type: newAnnType,
                          is_banner_visible: 1,
                          notify_all: annNotifyAll
                        })
                      });
                      setNewAnnTitle('');
                      setNewAnnContent('');
                      apiRequest<{ announcements: any[] }>('/admin/announcements').then(r =>
                        setAnnouncements(r.announcements || [])
                      );
                    }}
                    className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl"
                  >
                    Publish Banner
                  </button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pt-2">
                  {announcements.map(a => (
                    <div
                      key={a.id}
                      className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{a.title}</div>
                        <div className="text-slate-500 mt-0.5">{a.content}</div>
                      </div>
                      <button
                        onClick={async () => {
                          await apiRequest(`/admin/announcements/${a.id}`, { method: 'DELETE' });
                          apiRequest<{ announcements: any[] }>('/admin/announcements').then(r =>
                            setAnnouncements(r.announcements || [])
                          );
                        }}
                        className="p-1 text-red-500 hover:bg-red-500/10 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5F: MEDIA & LOGS */}
          {moreSubTab === 'media_logs' && (
            <div className="space-y-6 text-xs">
              {canContent && (
                <div className={`${cardCls} p-5 space-y-3`}>
                  <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                    MEDIA LIBRARY
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Asset Name"
                      value={mediaName}
                      onChange={e => setMediaName(e.target.value)}
                      className={inputCls}
                    />
                    <input
                      type="url"
                      placeholder="Image URL"
                      value={mediaUploadUrl}
                      onChange={e => setMediaUploadUrl(e.target.value)}
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!mediaUploadUrl) return;
                        await apiRequest('/media/upload', {
                          method: 'POST',
                          body: JSON.stringify({
                            original_name: mediaName || 'banner.png',
                            url: mediaUploadUrl
                          })
                        });
                        setMediaName('');
                        setMediaUploadUrl('');
                        apiRequest<{ items: any[] }>('/media').then(r => setMediaItems(r.items || []));
                      }}
                      className="py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl"
                    >
                      Save Asset
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {mediaItems.map(item => (
                      <div
                        key={item.id}
                        className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                      >
                        <img src={item.url} alt={item.original_name} className="w-full h-24 object-cover rounded-lg" />
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-[10px] text-slate-600 dark:text-slate-400">
                            {item.original_name}
                          </span>
                          <button
                            onClick={async () => {
                              await apiRequest(`/media/${item.id}`, { method: 'DELETE' });
                              apiRequest<{ items: any[] }>('/media').then(r => setMediaItems(r.items || []));
                            }}
                            className="text-red-500 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isSuperAdmin && (
                <div className={`${cardCls} p-5 space-y-3`}>
                  <h3 className="font-gaming font-bold text-base text-slate-900 dark:text-white">
                    AUDIT LOGS
                  </h3>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    {activityLogs.map(log => (
                      <div key={log.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div>
                          <span className="font-mono text-orange-600 dark:text-orange-400 font-bold">
                            [{log.action}]
                          </span>{' '}
                          <strong className="text-slate-900 dark:text-white">{log.admin_name}</strong>:{' '}
                          <span className="text-slate-600 dark:text-slate-300">{log.details}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {formatISTDateTime(log.created_at)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* CREATE / EDIT MATCH MODAL (Global so it works from Matches list & Match Inspector) */}
      {showTournamentModal && editingTournament && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-4">
          <div className="w-full max-w-xl max-h-[90dvh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <h3 className="font-gaming font-bold text-lg text-slate-900 dark:text-white">
                {editingTournament.id ? 'EDIT MATCH' : 'CREATE NEW MATCH'}
              </h3>
              <button
                type="button"
                onClick={() => { setShowTournamentModal(false); setTournamentSaveStatus('idle'); }}
                className="text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              id="admin-tournament-form"
              onSubmit={async e => {
                e.preventDefault();
                const parsedSlots = Number(editingTournament.total_slots);
                if (!Number.isFinite(parsedSlots) || parsedSlots < 2 || parsedSlots > 200) {
                  alert('Total slots must be between 2 and 200.');
                  return;
                }
                setTournamentSaveStatus('loading');
                try {
                  const normalizedBanner = normalizeImageUrl(editingTournament.banner_image);
                  const cleanBreakdown = (Array.isArray(editingTournament.prize_breakdown) ? editingTournament.prize_breakdown : [])
                    .filter((item: any) => item.amount !== '' && item.amount !== null && item.amount !== undefined)
                    .map((item: any, idx: number) => ({
                      rank: idx + 1,
                      amount: Math.max(0, Math.round(Number(item.amount || 0)))
                    }));
                  const payload = {
                    ...editingTournament,
                    entry_fee: Math.max(0, Number(editingTournament.entry_fee || 0)),
                    prize_pool: Math.max(0, Number(editingTournament.prize_pool || 0)),
                    prize_breakdown: cleanBreakdown,
                    total_slots: Math.round(parsedSlots),
                    description: String(editingTournament.description || ''),
                    banner_image: normalizedBanner,
                    match_at: new Date(editingTournament.match_at).toISOString()
                  };
                  if (editingTournament.id) {
                    await apiRequest(`/admin/tournaments/${editingTournament.id}`, {
                      method: 'PUT',
                      body: JSON.stringify(payload)
                    });
                  } else {
                    await apiRequest('/admin/tournaments', {
                      method: 'POST',
                      body: JSON.stringify(payload)
                    });
                  }
                  setTournamentSaveStatus('success');
                  await new Promise(r => setTimeout(r, 550));
                  setTournamentSaveStatus('idle');
                  setShowTournamentModal(false);
                  const refreshed = await apiRequest<{ tournaments: any[] }>('/tournaments');
                  const updatedList = refreshed.tournaments || [];
                  setTournaments(updatedList);
                  if (inspectedMatch && editingTournament.id === inspectedMatch.id) {
                    await openMatchInspector(inspectedMatch, matchInspectorTab);
                  }
                  window.dispatchEvent(new Event('flaxy_tournaments_updated'));
                } catch (err: any) {
                  setTournamentSaveStatus('idle');
                  alert(err.message);
                }
              }}
              className="flex-1 min-h-0 flex flex-col text-xs"
            >
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] p-4 sm:p-5 pb-8 space-y-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Match Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTournament.title}
                    onChange={e => setEditingTournament({ ...editingTournament, title: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Match Description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={2000}
                    placeholder="Write match overview, prize distribution, kill rewards, or special instructions..."
                    value={editingTournament.description || ''}
                    onChange={e => setEditingTournament({ ...editingTournament, description: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Mode
                    </label>
                    <select
                      value={editingTournament.game_mode}
                      onChange={e => setEditingTournament({ ...editingTournament, game_mode: e.target.value })}
                      className={inputCls}
                    >
                      <option value="Solo">Solo</option>
                      <option value="Duo">Duo</option>
                      <option value="Squad">Squad</option>
                      <option value="Clash Squad">Clash Squad</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Map
                    </label>
                    <select
                      value={editingTournament.map_name}
                      onChange={e => setEditingTournament({ ...editingTournament, map_name: e.target.value })}
                      className={inputCls}
                    >
                      <option value="Bermuda">Bermuda</option>
                      <option value="Purgatory">Purgatory</option>
                      <option value="Kalahari">Kalahari</option>
                      <option value="Alpine">Alpine</option>
                      <option value="Nextra">Nextra</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Entry (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editingTournament.entry_fee}
                      onChange={e =>
                        setEditingTournament({
                          ...editingTournament,
                          entry_fee: e.target.value === '' ? '' : parseInt(e.target.value, 10)
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Prize (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editingTournament.prize_pool}
                      onChange={e =>
                        setEditingTournament({
                          ...editingTournament,
                          prize_pool: e.target.value === '' ? '' : parseInt(e.target.value, 10)
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Slots (2–200) *
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={200}
                      required
                      value={editingTournament.total_slots}
                      onChange={e =>
                        setEditingTournament({
                          ...editingTournament,
                          total_slots: e.target.value === '' ? '' : parseInt(e.target.value, 10)
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="space-y-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block font-semibold text-slate-700 dark:text-slate-300">
                      Rank-wise Prizes (₹)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const current = Array.isArray(editingTournament.prize_breakdown)
                          ? editingTournament.prize_breakdown
                          : [];
                        if (current.length >= 25) return;
                        setEditingTournament({
                          ...editingTournament,
                          prize_breakdown: [...current, { rank: current.length + 1, amount: '' }]
                        });
                      }}
                      className="px-2.5 py-1 bg-orange-500/15 hover:bg-orange-500 text-orange-600 dark:text-orange-400 hover:text-white rounded-lg font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Prize</span>
                    </button>
                  </div>

                  {Array.isArray(editingTournament.prize_breakdown) && editingTournament.prize_breakdown.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {editingTournament.prize_breakdown.map((prizeItem: any, pIdx: number) => (
                        <div key={pIdx} className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {getOrdinalRankLabel(pIdx + 1)} (₹)
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${getOrdinalRankLabel(pIdx + 1)}`}
                              onClick={() => {
                                const updated = (editingTournament.prize_breakdown || [])
                                  .filter((_: any, i: number) => i !== pIdx)
                                  .map((item: any, idx: number) => ({ ...item, rank: idx + 1 }));
                                setEditingTournament({
                                  ...editingTournament,
                                  prize_breakdown: updated
                                });
                              }}
                              className="p-0.5 text-slate-400 hover:text-red-500 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="number"
                            min={0}
                            placeholder="0"
                            value={prizeItem.amount}
                            onChange={e => {
                              const nextVal = e.target.value === '' ? '' : parseInt(e.target.value, 10);
                              const updated = [...(editingTournament.prize_breakdown || [])];
                              updated[pIdx] = { rank: pIdx + 1, amount: nextVal };
                              setEditingTournament({
                                ...editingTournament,
                                prize_breakdown: updated
                              });
                            }}
                            className={inputCls}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      No rank prizes added. Click &ldquo;+ Add Prize&rdquo; to add 1st, 2nd, 3rd, 4th... winner prizes.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Match Time (IST)
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={editingTournament.match_at}
                      onChange={e => setEditingTournament({ ...editingTournament, match_at: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Status
                    </label>
                    <select
                      value={editingTournament.status}
                      onChange={e => setEditingTournament({ ...editingTournament, status: e.target.value })}
                      className={inputCls}
                    >
                      <option value="Registration Open">Registration Open</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Live">Live</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block font-semibold text-slate-700 dark:text-slate-300">
                      Banner Image URL or Upload
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                      <Upload className="w-3.5 h-3.5 text-orange-500" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            setEditingTournament({
                              ...editingTournament,
                              banner_image: reader.result as string
                            });
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Paste image link (https://... or Google Drive link)"
                    value={editingTournament.banner_image || ''}
                    onChange={e => setEditingTournament({ ...editingTournament, banner_image: e.target.value })}
                    className={inputCls}
                  />
                  <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <img
                      src={getSafeImageUrl(editingTournament.banner_image, DEFAULT_MATCH_BANNER)}
                      alt="Match banner preview"
                      className="w-20 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      onError={e => {
                        (e.currentTarget as HTMLImageElement).src = DEFAULT_MATCH_BANNER;
                      }}
                    />
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Live Banner Preview — supports direct image URLs, Google Drive share links, or uploaded photos.
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Rules
                  </label>
                  <textarea
                    rows={3}
                    value={editingTournament.rules_text || ''}
                    onChange={e => setEditingTournament({ ...editingTournament, rules_text: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* Always-Visible Pinned Confirm & Save Footer */}
              <div className="shrink-0 px-4 sm:px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => { setShowTournamentModal(false); setTournamentSaveStatus('idle'); }}
                  className="flex-1 min-h-[46px] py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <SpringActionButton
                  type="submit"
                  form="admin-tournament-form"
                  status={tournamentSaveStatus}
                  idleLabel="Confirm & Save Match"
                  loadingLabel="Saving Match..."
                  successLabel="Match Confirmed!"
                  className="flex-[2]"
                />
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingScreenshot && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4">
          <div className="relative max-w-lg w-full max-h-[90dvh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="shrink-0 flex justify-between items-center px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <span className="font-gaming font-bold text-sm text-slate-900 dark:text-white">
                Payment Receipt Screenshot
              </span>
              <button
                type="button"
                onClick={() => setViewingScreenshot(null)}
                className="text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-4 text-center">
              <img src={viewingScreenshot} alt="Receipt" className="max-h-[70dvh] mx-auto rounded-xl object-contain" />
            </div>
          </div>
        </div>
      )}

      {rejectModalPayment && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-4">
          <div className="w-full max-w-md max-h-[90dvh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h4 className="font-gaming font-bold text-lg text-slate-900 dark:text-white">
                REJECT PAYMENT
              </h4>
              <button
                type="button"
                onClick={() => { setRejectModalPayment(null); setRejectSaveStatus('idle'); }}
                className="text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-5 space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enter reason for declining this UPI payment.
              </p>
              <textarea
                rows={3}
                required
                placeholder="e.g. UTR not found or wrong amount"
                value={rejectionReason}
                onChange={e => setRejectionReason(e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="shrink-0 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => { setRejectModalPayment(null); setRejectSaveStatus('idle'); }}
                className="flex-1 min-h-[46px] px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <SpringActionButton
                type="button"
                variant="danger"
                status={rejectSaveStatus}
                onClick={() => handleVerifyPayment(rejectModalPayment.id, 'rejected', rejectionReason)}
                idleLabel="Confirm Reject"
                loadingLabel="Rejecting..."
                successLabel="Rejected!"
                className="flex-[2]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
