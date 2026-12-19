import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquareQuote,
  Package,
  Palette,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.tsx';
import { useStudio } from '../context/StudioContext.tsx';
import { databaseService } from '../services/database.ts';
import { buildWhatsAppHref, sanitizeWhatsAppNumber } from '../services/whatsapp.ts';
import type { AdminStudioData } from '../types/index.ts';
import { AdminOrders } from './Orders.tsx';
import { AdminProducts } from './Products.tsx';
import { AdminProjects } from './Projects.tsx';
import { AdminSettings } from './Settings.tsx';

type AdminTab = 'overview' | 'products' | 'projects' | 'services' | 'orders' | 'settings';

export function AdminDashboard() {
  const {
    adminToken,
    authStatus,
    error: publicError,
    loginAdmin,
    setupAdminPasscode,
    logoutAdmin,
    refreshAuthStatus,
    refreshPublicData,
    showToast,
  } = useStudio();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [adminData, setAdminData] = useState<AdminStudioData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [adminDataError, setAdminDataError] = useState<string | null>(null);

  // Auth states
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [importingLocal, setImportingLocal] = useState(false);
  const [schemaSql, setSchemaSql] = useState<string | null>(null);
  const [showSchemaSql, setShowSchemaSql] = useState(false);
  const [loadingSql, setLoadingSql] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [checkingSupabase, setCheckingSupabase] = useState(false);

  // Services & real client reviews inline forms
  const [newServiceTitle, setNewServiceTitle] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState('Atelier Haute Couture');
  const [newServiceSummary, setNewServiceSummary] = useState('');
  const [newTestAuthor, setNewTestAuthor] = useState('');
  const [newTestOccasion, setNewTestOccasion] = useState('');
  const [newTestQuote, setNewTestQuote] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!adminToken) return;
    setLoadingData(true);
    setAdminDataError(null);
    try {
      const fresh = await databaseService.getAdminData(adminToken);
      setAdminData(fresh);
      await refreshPublicData();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erreur de chargement du tableau de bord.';
      setAdminDataError(message);
      showToast(message, 'error');
    } finally {
      setLoadingData(false);
    }
  }, [adminToken, refreshPublicData, showToast]);

  useEffect(() => {
    if (adminToken) {
      void loadAdminData();
    } else {
      setAdminData(null);
    }
  }, [adminToken, loadAdminData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (authStatus.mode === 'unclaimed') {
      if (passcode.trim().length < 8) {
        setAuthError('Le mot de passe doit contenir au moins 8 caractères.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setAuthError('Les deux saisies ne correspondent pas.');
        return;
      }
    }
    setAuthSubmitting(true);
    try {
      if (authStatus.mode === 'unclaimed') {
        await setupAdminPasscode(passcode);
        showToast('Accès administrateur initialisé et sécurisé.');
      } else {
        await loginAdmin(passcode);
        showToast('Connexion administrateur réussie.');
      }
      setPasscode('');
      setConfirmPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Échec de l’authentification.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  if (!adminToken) {
    const isUnclaimed = authStatus.mode === 'unclaimed';
    return (
      <>
        <SeoHead
          title="Administration BOB COUTURE"
          description="Espace sécurisé d’administration de la maison BOB COUTURE."
          canonicalPath="/admin"
        />
        <section className="flex min-h-[75vh] items-center justify-center bg-[var(--brand-surface)] px-4 py-16">
          <div className="w-full max-w-md border border-black/10 bg-white p-8 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex h-10 w-10 items-center justify-center bg-[#0B0B0C] text-[#C8A96A]">
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="font-display text-3xl font-semibold text-slate-900">
                {isUnclaimed
                  ? 'Initialiser l’administration'
                  : 'Administration BOB COUTURE'}
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                {isUnclaimed
                  ? 'Créez votre mot de passe administrateur pour gérer les créations, photos, demandes sur mesure, rendez-vous et coordonnées de l’atelier.'
                  : 'Connectez-vous pour publier vos créations, importer des photos et suivre les demandes clients.'}
              </p>
            </div>

            {authStatus.supabaseConfigured && authStatus.supabaseSchemaReady === false && (
              <div className="border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950 space-y-1">
                <div className="font-semibold">
                  Supabase connecté — tables en attente de création
                </div>
                <p className="text-amber-900">
                  Vous pouvez vous connecter dès maintenant : l’espace administrateur fonctionne en
                  mode local temporaire et vous permet de copier directement le script{' '}
                  <code className="rounded bg-amber-100 px-1 py-0.5">supabase/schema.sql</code>.
                </p>
              </div>
            )}

            {authStatus.backendMode === 'supabase' &&
              publicError &&
              publicError.includes('supabase/schema.sql') && (
                <div className="border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950 space-y-1.5">
                  <div className="font-semibold">
                    Base Supabase connectée, mais tables non créées
                  </div>
                  <p>{publicError}</p>
                  <p className="text-amber-900">
                    Ouvrez le <strong>SQL Editor</strong> de Supabase, exécutez le fichier{' '}
                    <code className="rounded bg-amber-100 px-1 py-0.5">supabase/schema.sql</code>,
                    puis reconnectez-vous.
                  </p>
                </div>
              )}

            {authError && (
              <div className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  {isUnclaimed
                    ? 'Nouveau mot de passe (8 caractères min.)'
                    : 'Mot de passe administrateur'}
                </label>
                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  autoComplete={isUnclaimed ? 'new-password' : 'current-password'}
                  className="h-11 w-full border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0B0B0C]"
                />
              </div>

              {isUnclaimed && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Confirmer le mot de passe
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    autoComplete="new-password"
                    className="h-11 w-full border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0B0B0C]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="h-11 w-full bg-[#0B0B0C] text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#1E1C1A] disabled:opacity-60 cursor-pointer"
              >
                {authSubmitting
                  ? 'Vérification...'
                  : isUnclaimed
                    ? 'Activer l’espace administrateur'
                    : 'Se connecter'}
              </button>
            </form>

            <div className="border-t border-slate-100 pt-4 text-center">
              <Link to="/" className="text-xs font-medium text-slate-500 hover:text-slate-900">
                Retourner sur le site public
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'products', label: 'Créations & Boutique', icon: Package },
    { id: 'projects', label: 'Galerie & Portfolio', icon: FolderKanban },
    { id: 'services', label: 'Services & Avis clients', icon: Briefcase },
    { id: 'orders', label: 'Sur-mesure, RDV & Messages', icon: ShoppingCart },
    { id: 'settings', label: 'Maison & Personnalisation', icon: Palette },
  ];

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceTitle.trim()) return;
    await databaseService.saveService(adminToken, {
      number: String((adminData?.services.length || 0) + 1).padStart(2, '0'),
      title: newServiceTitle.trim(),
      category: newServiceCategory.trim() || 'Atelier Haute Couture',
      summary: newServiceSummary.trim() || 'Prestation configurée depuis l’administration.',
      description: newServiceSummary.trim() || 'Prestation configurée depuis l’administration.',
      deliverables: ['Étude stylistique', 'Prise de mesures', 'Finitions couture'],
      featured: true,
    });
    setNewServiceTitle('');
    setNewServiceSummary('');
    await loadAdminData();
    showToast('Service ajouté.');
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTestAuthor.trim() || !newTestQuote.trim()) return;
    await databaseService.saveTestimonial(adminToken, {
      authorName: newTestAuthor.trim(),
      authorRole: 'Client(e) BOB COUTURE',
      occasion: newTestOccasion.trim(),
      quote: newTestQuote.trim(),
      published: true,
    });
    setNewTestAuthor('');
    setNewTestOccasion('');
    setNewTestQuote('');
    await loadAdminData();
    showToast('Avis client publié.');
  };

  const handleLoadOrToggleSql = async (copyAfterLoad = false) => {
    setLoadingSql(true);
    try {
      let sql = schemaSql;
      if (!sql) {
        const res = await databaseService.getSupabaseSchemaSql(adminToken);
        sql = res.sql;
        setSchemaSql(sql);
      }
      if (copyAfterLoad) {
        try {
          await navigator.clipboard.writeText(sql);
          setCopiedSql(true);
          window.setTimeout(() => setCopiedSql(false), 2500);
          showToast('Script SQL copié dans le presse-papiers.');
        } catch {
          setShowSchemaSql(true);
          showToast('Sélectionnez et copiez le script affiché ci-dessous.', 'info');
        }
      } else {
        setShowSchemaSql((prev) => !prev);
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Impossible de charger supabase/schema.sql.',
        'error'
      );
    } finally {
      setLoadingSql(false);
    }
  };

  const handleCheckSupabase = async () => {
    setCheckingSupabase(true);
    try {
      const status = await databaseService.checkSupabaseStatus(adminToken);
      await refreshAuthStatus();
      await loadAdminData();
      if (status.supabaseSchemaReady) {
        showToast('Supabase est prêt : toutes les tables sont détectées.');
      } else {
        showToast(
          `Tables encore manquantes : ${status.supabaseMissingTables.length}. Exécutez supabase/schema.sql dans Supabase.`,
          'info'
        );
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Échec de la vérification Supabase.',
        'error'
      );
    } finally {
      setCheckingSupabase(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Administration BOB COUTURE"
        description="Console de gestion BOB COUTURE."
        canonicalPath="/admin"
      />

      <div className="min-h-[82vh] bg-slate-50">
        <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
          <aside className="w-full shrink-0 border-b border-slate-200 bg-white lg:min-h-[82vh] lg:w-64 lg:border-r lg:border-b-0">
            <div className="border-b border-slate-100 px-5 py-4">
              <div className="text-xs font-medium uppercase tracking-wider text-[#C8A96A]">
                Atelier Admin
              </div>
              <div className="mt-0.5 font-display text-xl font-semibold text-slate-900 truncate">
                {adminData?.config.companyName || 'BOB COUTURE'}
              </div>
            </div>

            <nav className="flex overflow-x-auto p-2 lg:flex-col lg:gap-1">
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tab === id
                      ? 'bg-[#0B0B0C] text-[#FAF7F2]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>

            <div className="hidden border-t border-slate-100 p-4 space-y-2 lg:block">
              <Link
                to="/"
                className="flex h-9 items-center justify-between border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:border-slate-400"
              >
                <span>Voir le site public</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={logoutAdmin}
                className="flex h-9 w-full items-center justify-between border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:border-red-300 hover:text-red-700 cursor-pointer"
              >
                <span>Déconnexion</span>
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </aside>

          <main className="flex-1 p-5 sm:p-8">
            {loadingData && !adminData ? (
              <div className="grid gap-4 sm:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-24 animate-pulse border border-slate-200 bg-white" />
                ))}
              </div>
            ) : adminDataError && !adminData ? (
              <div className="border border-red-200 bg-red-50 p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-red-900">
                  Impossible de charger les données de l’administration
                </h2>
                <p className="text-sm text-red-800">{adminDataError}</p>
                {adminDataError.includes('supabase/schema.sql') && (
                  <div className="border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 space-y-2">
                    <div className="font-semibold">Étapes pour activer l’administration :</div>
                    <ol className="list-decimal space-y-1 pl-5">
                      <li>
                        Ouvrez le <strong>SQL Editor</strong> de votre projet Supabase.
                      </li>
                      <li>
                        Copiez et exécutez l’intégralité du fichier{' '}
                        <code className="rounded bg-amber-100 px-1 py-0.5">supabase/schema.sql</code>
                        .
                      </li>
                      <li>
                        Revenez ici et cliquez sur <strong>Réessayer</strong> (vous pourrez ensuite
                        importer le fichier local si nécessaire).
                      </li>
                    </ol>
                    <p className="text-amber-900">
                      Alternative immédiate : pour fonctionner en mode local (
                      <code className="rounded bg-amber-100 px-1 py-0.5">
                        data/studio-store.json
                      </code>
                      ), retirez temporairement{' '}
                      <code className="rounded bg-amber-100 px-1 py-0.5">SUPABASE_URL</code> et{' '}
                      <code className="rounded bg-amber-100 px-1 py-0.5">
                        SUPABASE_SERVICE_ROLE_KEY
                      </code>{' '}
                      des Secrets du serveur.
                    </p>
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void loadAdminData()}
                    className="inline-flex h-10 items-center bg-[#0B0B0C] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#1E1C1A] cursor-pointer"
                  >
                    Réessayer
                  </button>
                  <button
                    type="button"
                    onClick={logoutAdmin}
                    className="inline-flex h-10 items-center border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    Se déconnecter
                  </button>
                </div>
              </div>
            ) : !adminData ? null : (
              <>
                {authStatus.supabaseConfigured && authStatus.supabaseSchemaReady === false && (
                  <div className="mb-6 border border-amber-300 bg-amber-50 p-5 text-xs leading-relaxed text-amber-950 space-y-3">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-semibold text-sm text-amber-950">
                          <Database className="h-4 w-4 text-amber-700" />
                          <span>
                            Supabase connecté — mode local temporaire actif
                          </span>
                        </div>
                        <p className="text-amber-900">
                          Les tables de{' '}
                          <code className="rounded bg-amber-100 px-1 py-0.5">
                            supabase/schema.sql
                          </code>{' '}
                          ne sont pas encore créées dans votre projet Supabase
                          {authStatus.supabaseMissingTables &&
                          authStatus.supabaseMissingTables.length > 0
                            ? ` (${authStatus.supabaseMissingTables.length} tables manquantes)`
                            : ''}
                          . Vos accès et modifications restent disponibles ici sur le stockage local
                          en attendant l’exécution du SQL.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={loadingSql}
                          onClick={() => void handleLoadOrToggleSql(true)}
                          className="inline-flex h-9 items-center gap-1.5 bg-[#0B0B0C] px-3 text-xs font-medium text-[#FAF7F2] hover:bg-[#1E1C1A] disabled:opacity-60 cursor-pointer"
                        >
                          {copiedSql ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{copiedSql ? 'SQL copié' : 'Copier le SQL'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={loadingSql}
                          onClick={() => void handleLoadOrToggleSql(false)}
                          className="inline-flex h-9 items-center gap-1.5 border border-amber-400 bg-white px-3 text-xs font-medium text-amber-950 hover:bg-amber-100 disabled:opacity-60 cursor-pointer"
                        >
                          <span>{showSchemaSql ? 'Masquer le SQL' : 'Afficher le SQL'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={checkingSupabase}
                          onClick={() => void handleCheckSupabase()}
                          className="inline-flex h-9 items-center gap-1.5 border border-amber-400 bg-white px-3 text-xs font-medium text-amber-950 hover:bg-amber-100 disabled:opacity-60 cursor-pointer"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${checkingSupabase ? 'animate-spin' : ''}`}
                          />
                          <span>
                            {checkingSupabase ? 'Vérification...' : 'Vérifier Supabase'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {showSchemaSql && schemaSql && (
                      <textarea
                        readOnly
                        value={schemaSql}
                        onFocus={(e) => e.currentTarget.select()}
                        rows={10}
                        aria-label="Script SQL supabase/schema.sql"
                        className="w-full border border-amber-300 bg-white p-3 font-mono text-[11px] leading-relaxed text-slate-800 outline-none"
                      />
                    )}
                  </div>
                )}

                {tab === 'overview' && (
                  <div className="space-y-8">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <h1 className="font-display text-3xl font-semibold text-slate-900">
                          Tableau de bord {adminData.config.companyName}
                        </h1>
                        <p className="text-xs text-slate-500">
                          Stockage :{' '}
                          {authStatus.backendMode === 'supabase'
                            ? 'Supabase'
                            : 'Serveur local sécurisé'}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {authStatus.backendMode === 'supabase' && (
                          <button
                            type="button"
                            disabled={importingLocal}
                            onClick={async () => {
                              setImportingLocal(true);
                              try {
                                await databaseService.importLocalToSupabase(adminToken);
                                await loadAdminData();
                                showToast('Données locales importées vers Supabase avec succès.');
                              } catch (err) {
                                showToast(
                                  err instanceof Error
                                    ? err.message
                                    : 'Impossible d’importer les données locales.',
                                  'error'
                                );
                              } finally {
                                setImportingLocal(false);
                              }
                            }}
                            className="inline-flex h-9 items-center gap-2 border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:border-[#0B0B0C] disabled:opacity-60 cursor-pointer"
                          >
                            <Database className="h-3.5 w-3.5 text-[#C8A96A]" />
                            <span>
                              {importingLocal
                                ? 'Importation...'
                                : 'Importer le fichier local vers Supabase'}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={logoutAdmin}
                          className="inline-flex h-9 items-center gap-2 border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 lg:hidden cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Déconnexion</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="border border-slate-200 bg-white p-5">
                        <div className="text-xs text-slate-500">Créations au catalogue</div>
                        <div className="mt-2 font-display text-3xl font-semibold text-slate-900 tabular-nums">
                          {adminData.products.length}
                        </div>
                      </div>
                      <div className="border border-slate-200 bg-white p-5">
                        <div className="text-xs text-slate-500">Photos galerie &amp; portfolio</div>
                        <div className="mt-2 font-display text-3xl font-semibold text-slate-900 tabular-nums">
                          {adminData.projects.length}
                        </div>
                      </div>
                      <div className="border border-slate-200 bg-white p-5">
                        <div className="text-xs text-slate-500">Commandes &amp; Sur-mesure</div>
                        <div className="mt-2 font-display text-3xl font-semibold text-slate-900 tabular-nums">
                          {adminData.orders.length + adminData.customOrders.length}
                        </div>
                      </div>
                      <div className="border border-slate-200 bg-white p-5">
                        <div className="text-xs text-slate-500">Rendez-vous &amp; Messages</div>
                        <div className="mt-2 font-display text-3xl font-semibold text-slate-900 tabular-nums">
                          {adminData.appointments.length + adminData.messages.length}
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                      <div className="border border-slate-200 bg-white p-6 space-y-4">
                        <h2 className="text-sm font-semibold text-slate-900">Actions rapides</h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => setTab('products')}
                            className="border border-slate-200 p-4 text-left hover:border-[#0B0B0C] cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-slate-900">
                              Ajouter une création
                            </div>
                            <div className="mt-1 text-xs text-slate-500">
                              Importer une photo, définir taille, tissu et prix ou sur devis
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTab('projects')}
                            className="border border-slate-200 p-4 text-left hover:border-[#0B0B0C] cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-slate-900">
                              Mettre à jour la galerie
                            </div>
                            <div className="mt-1 text-xs text-slate-500">
                              Remplacer les visuels d’illustration par vos vraies photos
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTab('settings')}
                            className="border border-slate-200 p-4 text-left hover:border-[#0B0B0C] cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-slate-900">
                              Compléter les coordonnées
                            </div>
                            <div className="mt-1 text-xs text-slate-500">
                              WhatsApp, adresse de l’atelier, nom du créateur et réseaux sociaux
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setTab('orders')}
                            className="border border-slate-200 p-4 text-left hover:border-[#0B0B0C] cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-slate-900">
                              Suivre sur-mesure &amp; RDV
                            </div>
                            <div className="mt-1 text-xs text-slate-500">
                              Consulter les demandes de confection et rendez-vous styliste
                            </div>
                          </button>
                        </div>
                      </div>

                      <div className="border border-slate-200 bg-white p-6 space-y-3">
                        <h2 className="text-sm font-semibold text-slate-900">
                          Synthèse de la maison
                        </h2>
                        <dl className="divide-y divide-slate-100 text-xs">
                          <div className="flex justify-between py-2.5">
                            <dt className="text-slate-500">Maison</dt>
                            <dd className="font-medium text-slate-900">
                              {adminData.config.companyName}
                            </dd>
                          </div>
                          <div className="flex justify-between py-2.5">
                            <dt className="text-slate-500">Créateur / Styliste</dt>
                            <dd className="text-slate-900">
                              {adminData.config.founderName || 'Non renseigné'}
                            </dd>
                          </div>
                          <div className="flex justify-between py-2.5">
                            <dt className="text-slate-500">WhatsApp configuré</dt>
                            <dd className="font-mono-tabular text-slate-900">
                              {adminData.config.contact.whatsapp ? (
                                <a
                                  href={buildWhatsAppHref(adminData.config.contact.whatsapp)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline decoration-[#C8A96A] underline-offset-2 hover:text-[#9A7A3A]"
                                >
                                  +{sanitizeWhatsAppNumber(adminData.config.contact.whatsapp)}
                                </a>
                              ) : (
                                'Non renseigné'
                              )}
                            </dd>
                          </div>
                          <div className="flex justify-between py-2.5">
                            <dt className="text-slate-500">Avis clients publiés</dt>
                            <dd className="font-mono-tabular text-slate-900">
                              {adminData.testimonials.filter((t) => t.published).length}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'products' && (
                  <AdminProducts
                    token={adminToken}
                    products={adminData.products}
                    categories={adminData.categories}
                    onChanged={loadAdminData}
                  />
                )}

                {tab === 'projects' && (
                  <AdminProjects
                    token={adminToken}
                    projects={adminData.projects}
                    categories={adminData.categories}
                    onChanged={loadAdminData}
                  />
                )}

                {tab === 'services' && (
                  <div className="space-y-10">
                    {/* Prestations couture */}
                    <section className="space-y-4">
                      <h2 className="font-display text-2xl font-semibold text-slate-900">
                        Services de l’atelier ({adminData.services.length})
                      </h2>

                      <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
                        {adminData.services.map((srv) => (
                          <div
                            key={srv.id}
                            className="flex items-center justify-between gap-4 p-4"
                          >
                            <div>
                              <div className="text-sm font-semibold text-slate-900">
                                {srv.number}. {srv.title}
                              </div>
                              <div className="text-xs text-slate-500">
                                {srv.category} · {srv.summary}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                await databaseService.deleteService(adminToken, srv.id);
                                await loadAdminData();
                                showToast('Service supprimé.');
                              }}
                              aria-label={`Supprimer ${srv.title}`}
                              className="p-2 text-slate-400 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <form
                        onSubmit={handleAddService}
                        className="border border-slate-200 bg-white p-5 space-y-3"
                      >
                        <div className="text-xs font-semibold text-slate-900">
                          Ajouter un service couture
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            required
                            value={newServiceTitle}
                            onChange={(e) => setNewServiceTitle(e.target.value)}
                            placeholder="Titre du service *"
                            className="h-10 border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
                          />
                          <input
                            type="text"
                            value={newServiceCategory}
                            onChange={(e) => setNewServiceCategory(e.target.value)}
                            placeholder="Catégorie (ex. Mariage & Dot)"
                            className="h-10 border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
                          />
                        </div>
                        <input
                          type="text"
                          value={newServiceSummary}
                          onChange={(e) => setNewServiceSummary(e.target.value)}
                          placeholder="Résumé du service..."
                          className="h-10 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center gap-1.5 bg-[#0B0B0C] px-4 text-xs font-medium text-[#FAF7F2] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Ajouter le service</span>
                        </button>
                      </form>
                    </section>

                    {/* Avis clients réels uniquement */}
                    <section className="space-y-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <MessageSquareQuote className="h-5 w-5 text-[#C8A96A]" />
                          <h2 className="font-display text-2xl font-semibold text-slate-900">
                            Avis clients ({adminData.testimonials.length})
                          </h2>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Aucun avis fictif n’est généré. La section « Avis clients » n’apparaît sur la page d’accueil que lorsque vous publiez ici de véritables témoignages.
                        </p>
                      </div>

                      {adminData.testimonials.length > 0 && (
                        <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
                          {adminData.testimonials.map((t) => (
                            <div
                              key={t.id}
                              className="flex items-start justify-between gap-4 p-4"
                            >
                              <div className="space-y-1">
                                <div className="text-xs font-semibold text-slate-900">
                                  {t.authorName}
                                  {t.occasion ? ` · ${t.occasion}` : ''}
                                </div>
                                <p className="text-xs text-slate-600">{t.quote}</p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await databaseService.saveTestimonial(adminToken, {
                                      ...t,
                                      published: !t.published,
                                    });
                                    await loadAdminData();
                                    showToast(
                                      !t.published ? 'Avis publié sur l’accueil.' : 'Avis masqué.'
                                    );
                                  }}
                                  className={`inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                    t.published
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                      : 'border-slate-200 bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {t.published ? (
                                    <Eye className="h-3.5 w-3.5" />
                                  ) : (
                                    <EyeOff className="h-3.5 w-3.5" />
                                  )}
                                  <span>{t.published ? 'Publié' : 'Masqué'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await databaseService.deleteTestimonial(adminToken, t.id);
                                    await loadAdminData();
                                    showToast('Avis supprimé.');
                                  }}
                                  aria-label="Supprimer l’avis"
                                  className="p-2 text-slate-400 hover:text-red-700 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={handleAddTestimonial}
                        className="border border-slate-200 bg-white p-5 space-y-3"
                      >
                        <div className="text-xs font-semibold text-slate-900">
                          Publier un véritable avis client
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            required
                            value={newTestAuthor}
                            onChange={(e) => setNewTestAuthor(e.target.value)}
                            placeholder="Nom du client *"
                            className="h-10 border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
                          />
                          <input
                            type="text"
                            value={newTestOccasion}
                            onChange={(e) => setNewTestOccasion(e.target.value)}
                            placeholder="Création / Occasion (ex. Tenue de mariage)"
                            className="h-10 border border-slate-200 px-3 text-sm outline-none focus:border-[#0B0B0C]"
                          />
                        </div>
                        <textarea
                          rows={2}
                          required
                          value={newTestQuote}
                          onChange={(e) => setNewTestQuote(e.target.value)}
                          placeholder="Témoignage authentique du client..."
                          className="w-full border border-slate-200 p-3 text-sm outline-none focus:border-[#0B0B0C]"
                        />
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center gap-1.5 bg-[#0B0B0C] px-4 text-xs font-medium text-[#FAF7F2] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Publier l’avis client</span>
                        </button>
                      </form>
                    </section>
                  </div>
                )}

                {tab === 'orders' && (
                  <AdminOrders
                    token={adminToken}
                    orders={adminData.orders}
                    customOrders={adminData.customOrders}
                    appointments={adminData.appointments}
                    messages={adminData.messages}
                    onChanged={loadAdminData}
                  />
                )}

                {tab === 'settings' && (
                  <AdminSettings
                    token={adminToken}
                    config={adminData.config}
                    onChanged={loadAdminData}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
