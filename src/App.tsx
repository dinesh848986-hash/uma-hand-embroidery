import { useCallback, useEffect, useState } from 'react';
import { Eye, Plus, ShieldCheck } from 'lucide-react';
import { AdminStudioPage } from './components/AdminStudioPage';
import { CustomOrderPage } from './components/CustomOrderPage';
import { Footer } from './components/Footer';
import { GalleryPage } from './components/GalleryPage';
import { HomePage } from './components/HomePage';
import { HoopDetailModal } from './components/HoopDetailModal';
import { HoopFormModal } from './components/HoopFormModal';
import { Navbar } from './components/Navbar';
import {
  createHoop,
  deleteHoop,
  fetchHoops,
  getLocalAdminSessionActive,
  restoreDefaultHoops,
  setLocalAdminSessionActive,
  updateHoop,
} from './lib/storage';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import type { AppRoute, Hoop, HoopInput } from './types';

function routeFromLocation(): AppRoute {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (path === 'admin' || path === 'studio') return 'admin';
  if (path === 'gallery') return 'gallery';
  if (path === 'order' || path === 'custom-order' || path === 'contact') return 'order';

  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'admin' || hash === 'studio') return 'admin';
  if (hash === 'gallery') return 'gallery';
  if (hash === 'order' || hash === 'custom-order' || hash === 'contact') return 'order';
  return 'home';
}

function pathForRoute(route: AppRoute): string {
  if (route === 'home') return '/';
  return `/${route}`;
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => routeFromLocation());
  const [hoops, setHoops] = useState<Hoop[]>([]);
  const [loadingHoops, setLoadingHoops] = useState(true);

  const [selectedHoop, setSelectedHoop] = useState<Hoop | null>(null);
  const [inspiredByHoop, setInspiredByHoop] = useState<Hoop | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingHoop, setEditingHoop] = useState<Hoop | null>(null);

  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 3200);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const targetPath = pathForRoute(nextRoute);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState({}, '', targetPath);
    }
  }, []);

  useEffect(() => {
    const syncRoute = () => setRoute(routeFromLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Load hoops from Supabase or mutable localStorage state
  const refreshHoops = useCallback(async () => {
    try {
      const data = await fetchHoops();
      setHoops(data);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load hoops.');
    } finally {
      setLoadingHoops(false);
    }
  }, [showToast]);

  useEffect(() => {
    refreshHoops();
  }, [refreshHoops]);

  // Auth listener (Supabase Auth or fallback localStorage PIN session)
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          setIsSignedIn(true);
          setUserEmail(data.session.user.email ?? null);
        }
      });
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        setIsSignedIn(Boolean(session?.user));
        setUserEmail(session?.user?.email ?? null);
      });
      return () => sub.subscription.unsubscribe();
    }

    if (getLocalAdminSessionActive()) {
      setIsSignedIn(true);
      setUserEmail('Local Admin');
    }
  }, []);

  const handleOpenNewHoop = () => {
    setEditingHoop(null);
    setFormOpen(true);
  };

  const handleEditHoop = (hoop: Hoop) => {
    setEditingHoop(hoop);
    setFormOpen(true);
  };

  const handleSaveHoop = async (input: HoopInput, id?: string) => {
    if (id) {
      const updated = await updateHoop(id, input);
      setHoops((prev) => prev.map((h) => (h.id === id ? updated : h)));
      showToast(`Saved "${updated.title}"`);
    } else {
      const created = await createHoop(input);
      setHoops((prev) => [created, ...prev]);
      showToast(`Published "${created.title}"`);
    }
  };

  const handleDeleteHoop = async (id: string) => {
    await deleteHoop(id);
    setHoops((prev) => prev.filter((h) => h.id !== id));
    setSelectedHoop((current) => (current?.id === id ? null : current));
    showToast('Hoop removed from gallery');
  };

  const handleRestoreDefaults = async () => {
    try {
      const restored = await restoreDefaultHoops();
      setHoops(restored);
      showToast('Sample hoops loaded into gallery');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not load sample hoops.');
    }
  };

  const handleRequestSimilar = (hoop: Hoop) => {
    setInspiredByHoop(hoop);
    navigate('order');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitAdmin = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      setLocalAdminSessionActive(false);
    }
    setIsSignedIn(false);
    setUserEmail(null);
    if (route === 'admin') navigate('home');
    showToast('Switched to Visitor View');
  };

  return (
    <div className="linen-bg flex min-h-screen flex-col text-[#2B2620]">
      {isSignedIn && (
        <div className="border-b border-white/10 bg-[#1F2E4D] px-4 py-2 text-[#FAF6F0]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-[#E6C572]" />
              <span>
                <strong>Admin Mode</strong>
                {userEmail ? ` · ${userEmail}` : ''}
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleOpenNewHoop}
                className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-[#C69C3A] px-3 py-1 font-semibold text-[#1F2E4D] transition hover:bg-[#D7AF52]"
              >
                <Plus className="h-3 w-3" />
                Add Hoop Photo
              </button>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="cursor-pointer rounded-full border border-white/25 px-3 py-1 font-medium text-white transition hover:bg-white/15"
              >
                Admin Panel
              </button>
              <button
                type="button"
                onClick={handleExitAdmin}
                className="cursor-pointer inline-flex items-center gap-1 rounded-full border border-white/25 px-3 py-1 font-medium text-[#E5E9F0] transition hover:bg-white/15"
                title="Sign out to preview what public visitors see"
              >
                <Eye className="h-3 w-3" />
                View as Visitor
              </button>
            </div>
          </div>
        </div>
      )}

      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        isOwnerSignedIn={isSignedIn}
      />

      <main className="flex-1">
        {loadingHoops ? (
          <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-28">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#EAE0D2] border-t-[#C69C3A]" />
              <p className="font-serif text-lg text-[#1F2E4D]">
                Unfolding the linen…
              </p>
            </div>
          </div>
        ) : route === 'home' ? (
          <HomePage
            hoops={hoops}
            onNavigate={navigate}
            onSelectHoop={setSelectedHoop}
            onEditHoop={isSignedIn ? handleEditHoop : undefined}
          />
        ) : route === 'gallery' ? (
          <GalleryPage
            hoops={hoops}
            isOwnerSignedIn={isSignedIn}
            onSelectHoop={setSelectedHoop}
            onOpenNewHoop={handleOpenNewHoop}
            onEditHoop={handleEditHoop}
          />
        ) : route === 'order' ? (
          <CustomOrderPage
            inspiredByHoop={inspiredByHoop}
            onClearInspired={() => setInspiredByHoop(null)}
          />
        ) : (
          <AdminStudioPage
            hoops={hoops}
            isSignedIn={isSignedIn}
            userEmail={userEmail}
            onAuthChange={(signedIn, email) => {
              setIsSignedIn(signedIn);
              setUserEmail(email);
            }}
            onOpenNewHoop={handleOpenNewHoop}
            onEditHoop={handleEditHoop}
            onDeleteHoop={handleDeleteHoop}
            onRestoreDefaults={handleRestoreDefaults}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <HoopDetailModal
        hoop={selectedHoop}
        onClose={() => setSelectedHoop(null)}
        onEdit={isSignedIn ? handleEditHoop : undefined}
        onRequestSimilar={handleRequestSimilar}
      />

      <HoopFormModal
        open={formOpen}
        editingHoop={editingHoop}
        onClose={() => setFormOpen(false)}
        onSave={handleSaveHoop}
        onDelete={handleDeleteHoop}
      />

      {toast && (
        <div
          role="status"
          className="animate-fade-up fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C69C3A]/35 bg-[#1F2E4D] px-5 py-2.5 text-xs font-semibold text-[#FAF6F0] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
