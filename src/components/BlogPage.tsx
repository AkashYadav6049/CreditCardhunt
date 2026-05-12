import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  Bold,
  Eye,
  EyeOff,
  Italic,
  Link,
  List,
  ListOrdered,
  Loader2,
  Maximize,
  Shield,
  Strikethrough,
  Underline,
} from 'lucide-react';
import {
  API_BASE_URL,
  authAPI,
  clearStoredAdminToken,
  getAuthHeaders,
  getStoredAdminToken,
  setStoredAdminToken,
} from '../services/api';

interface NavigateProp {
  onNavigate: (page: string, filter?: string) => void;
}

interface BlogPageProps extends NavigateProp {
  slug: string;
}

type ListItem = { _id: string; title: string; subtitle: string; slug: string; createdAt?: string };
type Post = ListItem & { bodyHtml: string; faqHtml: string };

function getBlogPostAbsoluteUrl(slug: string) {
  const path = `/blog/${encodeURIComponent(slug)}`;
  if (typeof globalThis.location === 'undefined') return path;
  return `${globalThis.location.origin}${path}`;
}

function getBlogListingAbsoluteUrl() {
  if (typeof globalThis.location === 'undefined') return '/blog';
  return `${globalThis.location.origin}/blog`;
}

export default function BlogPage({ onNavigate, slug }: Readonly<BlogPageProps>) {
  const [list, setList] = useState<ListItem[] | null>(null);
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reloadCounter, setReloadCounter] = useState(0);
  const [isBlogAdmin, setIsBlogAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function checkAdmin() {
      if (!getStoredAdminToken()) {
        if (!cancelled) setIsBlogAdmin(false);
        return;
      }
      const me = await authAPI.me();
      if (cancelled) return;
      if (me.success && me.data && (me.data.role === 'super-admin' || me.data.role === 'team-member')) {
        setIsBlogAdmin(true);
      } else {
        setIsBlogAdmin(false);
      }
    }
    void checkAdmin();
    return () => {
      cancelled = true;
    };
  }, [reloadCounter]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      setPost(null);

      if (!slug) {
        try {
          const res = await fetch(`${API_BASE_URL}/blog-submissions`);
          const json = await res.json();
          if (cancelled) return;
          if (!res.ok || !json.success) {
            throw new Error(json.error || 'Failed to load posts');
          }
          setList(json.data || []);
        } catch (e) {
          if (!cancelled) {
            setList([]);
            setError(e instanceof Error ? e.message : 'Failed to load posts');
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
        return;
      }

      setList(null);
      try {
        const res = await fetch(`${API_BASE_URL}/blog-submissions/by-slug/${encodeURIComponent(slug)}`);
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.success) {
          throw new Error(json.error || 'Post not found');
        }
        setPost(json.data);
      } catch (e) {
        if (!cancelled) {
          setPost(null);
          setError(e instanceof Error ? e.message : 'Post not found');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [slug, reloadCounter]);

  useEffect(() => {
    if (post?.title) {
      document.title = `${post.title} | CreditCardHunt.in Blog`;
    }
  }, [post]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <nav className="text-xs text-gray-500 mb-6" aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <button type="button" onClick={() => onNavigate('home')} className="hover:text-primary-600">
              Home
            </button>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <button type="button" onClick={() => onNavigate('blog')} className="hover:text-primary-600">
              Blog
            </button>
          </li>
          {slug ? (
            <>
              <li aria-hidden="true">/</li>
              <li className="text-gray-800 font-medium truncate max-w-[12rem]">{post?.title || slug}</li>
            </>
          ) : null}
        </ol>
      </nav>

      {loading && <p className="text-sm text-gray-600">Loading...</p>}

      {!loading && error && !post && slug && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700 mb-4">{error}</div>
      )}

      {!slug && !loading && list && (
        <>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">Blog</h1>
          <p className="text-sm text-gray-600 mb-8">Guides and articles on credit cards in India.</p>

          <BlogPostForm
            canPost={isBlogAdmin}
            onNavigate={onNavigate}
            onCreated={() => setReloadCounter((n) => n + 1)}
          />

          {error && list.length === 0 && <p className="text-sm text-amber-700 mb-4">{error}</p>}
          {list.length === 0 ? (
            <p className="text-sm text-gray-500">No posts yet. Add one from the admin blog editor.</p>
          ) : (
            <ul className="space-y-4">
              {list.map((item) => {
                const postUrl = getBlogPostAbsoluteUrl(item.slug);
                return (
                  <li key={item._id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-bold text-gray-900">
                      <a
                        href={postUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-900 hover:text-primary-600 transition-colors"
                      >
                        {item.title || 'Untitled'}
                      </a>
                    </h2>
                    {item.subtitle ? <p className="text-sm text-gray-600 mt-1">{item.subtitle}</p> : null}
                    <a
                      href={postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block text-sm font-semibold text-primary-600 hover:text-primary-700"
                    >
                      Read full article (opens in new tab) →
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {!loading && post && (
        <article>
          <header className="mb-10">
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">{post.title}</h1>
            {post.subtitle ? <p className="text-lg text-gray-600">{post.subtitle}</p> : null}
          </header>

          <section className="mb-12" aria-labelledby="blog-body-heading">
            <h2 id="blog-body-heading" className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              Rich text body
            </h2>
            <div
              className="blog-body text-gray-800 text-sm leading-relaxed space-y-4 [&_p]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-6 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary-600 [&_a]:underline"
              dangerouslySetInnerHTML={{
                __html: post.bodyHtml?.trim()
                  ? post.bodyHtml
                  : '<p class="text-gray-500">No article body was added for this post.</p>',
              }}
            />
          </section>

          <section className="mt-12 pt-8 border-t border-gray-200" aria-labelledby="blog-faq-heading">
            <h2 id="blog-faq-heading" className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              FAQ questions
            </h2>
            {post.faqHtml?.trim() ? (
              <div
                className="blog-faq text-gray-800 text-sm leading-relaxed space-y-4 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary-600 [&_a]:underline"
                dangerouslySetInnerHTML={{ __html: post.faqHtml }}
              />
            ) : (
              <p className="text-sm text-gray-500 rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-6">
                No FAQ content for this article yet.
              </p>
            )}
          </section>

          <p className="mt-10 text-sm text-gray-500">
            <a href={getBlogListingAbsoluteUrl()} className="font-semibold text-primary-600 hover:text-primary-700">
              ← All blogs
            </a>
            <span className="mx-2 text-gray-300">|</span>
            <button type="button" onClick={() => onNavigate('home')} className="font-semibold text-primary-600 hover:text-primary-700">
              Home
            </button>
          </p>
        </article>
      )}
    </div>
  );
}

function BlogPostForm({
  canPost,
  onNavigate,
  onCreated,
}: Readonly<{ canPost: boolean; onNavigate: (page: string) => void; onCreated?: () => void }>) {
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  if (!canPost) {
    return (
      <section
        className="rounded-2xl border border-gray-200 bg-gray-50 p-5 md:p-6 shadow-sm mb-10"
        aria-labelledby="blog-admin-only-heading"
      >
        <h2 id="blog-admin-only-heading" className="text-sm font-bold text-gray-900">
          Submit a new post
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Creating posts is limited to signed-in admins (same account as the Admin Panel). Public visitors can still read
          articles below.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-primary-700"
          >
            Admin sign in
          </button>
          <button
            type="button"
            onClick={() => onNavigate('blog-design')}
            className="rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            Blog editor
          </button>
        </div>
      </section>
    );
  }

  const getEditorHtml = (id: string) => {
    const element = document.getElementById(id);
    return element?.innerHTML?.trim() || '';
  };

  const getInputValue = (id: string) => {
    const element = document.getElementById(id) as HTMLInputElement | null;
    return element?.value?.trim() || '';
  };

  const clearForm = () => {
    ['blog-page-title', 'blog-page-subtitle', 'blog-page-slug'].forEach((id) => {
      const el = document.getElementById(id) as HTMLInputElement | null;
      if (el) el.value = '';
    });
    ['blog-page-body', 'blog-page-faq'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '';
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitStatus('saving');
    setSubmitMessage('');

    const payload = {
      title: getInputValue('blog-page-title'),
      subtitle: getInputValue('blog-page-subtitle'),
      bodyHtml: getEditorHtml('blog-page-body'),
      faqHtml: getEditorHtml('blog-page-faq'),
      slug: getInputValue('blog-page-slug'),
    };

    try {
      const response = await fetch(`${API_BASE_URL}/blog-submissions`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (response.status === 401) {
        clearStoredAdminToken();
        throw new Error('Session expired. Sign in again from Admin Panel.');
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to save blog post');
      }

      setSubmitStatus('success');
      setSubmitMessage('Your Blog data has been Submitted');
      clearForm();
      globalThis.alert('Your Blog data has been Submitted');
      onCreated?.();
    } catch (e) {
      setSubmitStatus('error');
      setSubmitMessage(e instanceof Error ? e.message : 'Failed to save blog post.');
    }
  };

  let statusColor = 'text-gray-600';
  if (submitStatus === 'success') statusColor = 'text-emerald-600';
  else if (submitStatus === 'error') statusColor = 'text-red-600';

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 md:p-7 shadow-sm mb-10" aria-labelledby="blog-form-heading">
      <header className="mb-2">
        <h2 id="blog-form-heading" className="text-lg md:text-xl font-bold text-gray-900">
          Submit a Blog Post
        </h2>
        <p className="mt-1 text-xs text-gray-500">Fill in all 5 fields below and submit.</p>
      </header>

      <form onSubmit={handleSubmit} className="mt-6 space-y-7">
        <FormField label="Title" fieldId="blog-page-title" value="" helper="Main headline for the article" />

        <FormField label="Sub title" fieldId="blog-page-subtitle" value="" helper="Supporting line under the title" />

        <div>
          <label htmlFor="blog-page-body" className="block text-sm font-medium text-gray-700 mb-2">
            Body
          </label>
          <RichTextEditor id="blog-page-body" placeholder="Write the article body..." minHeightClass="min-h-[220px]" />
          <p className="mt-1.5 block text-xs text-gray-500">Rich text body shown on the blog detail page.</p>
        </div>

        <div>
          <label htmlFor="blog-page-faq" className="block text-sm font-medium text-gray-700 mb-2">
            FAQ
          </label>
          <RichTextEditor id="blog-page-faq" placeholder="Questions and answers..." minHeightClass="min-h-[180px]" />
          <p className="mt-1.5 block text-xs text-gray-500">FAQ section shown at the bottom of the blog detail page.</p>
        </div>

        <FormField
          label="URL slug"
          fieldId="blog-page-slug"
          value=""
          helper="Lowercase, hyphens only (e.g. best-hdfc-travel-cards). Used as /blog/your-slug"
        />

        <div className="pt-2 flex justify-center">
          <button
            type="submit"
            disabled={submitStatus === 'saving'}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-8 py-3 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800 disabled:opacity-60"
          >
            {submitStatus === 'saving' ? 'Submitting...' : 'Submit'}
          </button>
        </div>

        {submitStatus !== 'idle' && (
          <p className={`text-center text-sm ${statusColor}`}>
            {submitMessage || (submitStatus === 'saving' ? 'Submitting...' : '')}
          </p>
        )}
      </form>
    </section>
  );
}

interface BlogAdminUserShape {
  name: string;
  email: string;
  role: 'super-admin' | 'team-member';
}

export function BlogDesignPage({ onNavigate }: Readonly<NavigateProp>) {
  const [authStatus, setAuthStatus] = useState<'loading' | 'unauthenticated' | 'authenticated'>('loading');
  const [currentUser, setCurrentUser] = useState<BlogAdminUserShape | null>(null);
  const [loginError, setLoginError] = useState('');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    const bootstrap = async () => {
      const token = getStoredAdminToken();
      if (!token) {
        setAuthStatus('unauthenticated');
        return;
      }
      try {
        const me = await authAPI.me();
        if (me.success && me.data && (me.data.role === 'super-admin' || me.data.role === 'team-member')) {
          setCurrentUser({ name: me.data.name, email: me.data.email, role: me.data.role });
          setAuthStatus('authenticated');
        } else {
          clearStoredAdminToken();
          setAuthStatus('unauthenticated');
        }
      } catch {
        clearStoredAdminToken();
        setAuthStatus('unauthenticated');
      }
    };
    void bootstrap();
  }, []);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);
    try {
      const res = await authAPI.login(loginForm.email.trim(), loginForm.password);
      if ('networkFailure' in res && res.networkFailure) {
        setLoginError(res.error || 'Cannot reach server');
        return;
      }
      if (!res.success || !res.data) {
        setLoginError(res.error || 'Login failed');
        return;
      }
      if (res.data.user.role !== 'super-admin' && res.data.user.role !== 'team-member') {
        setLoginError('This account is not an admin.');
        return;
      }
      setStoredAdminToken(res.data.token);
      setCurrentUser({
        name: res.data.user.name,
        email: res.data.user.email,
        role: res.data.user.role,
      });
      setAuthStatus('authenticated');
      setLoginForm({ email: '', password: '' });
    } catch (e) {
      setLoginError(e instanceof Error ? e.message : 'Unable to log in');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // ignore
    }
    clearStoredAdminToken();
    setCurrentUser(null);
    setAuthStatus('unauthenticated');
  };

  const getEditorHtml = (id: string) => {
    const element = document.getElementById(id);
    return element?.innerHTML?.trim() || '';
  };

  const getInputValue = (id: string) => {
    const element = document.getElementById(id) as HTMLInputElement | null;
    return element?.value?.trim() || '';
  };

  const handleSubmitForm = async () => {
    setSubmitStatus('saving');
    setSubmitMessage('');

    const payload = {
      title: getInputValue('blog-title'),
      subtitle: getInputValue('blog-subtitle'),
      bodyHtml: getEditorHtml('blog-body'),
      faqHtml: getEditorHtml('blog-faq'),
      slug: getInputValue('blog-slug'),
    };

    try {
      const response = await fetch(`${API_BASE_URL}/blog-submissions`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (response.status === 401) {
        clearStoredAdminToken();
        setCurrentUser(null);
        setAuthStatus('unauthenticated');
        throw new Error('Session expired. Please sign in again.');
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to save blog post');
      }

      setSubmitStatus('success');
      setSubmitMessage('Blog post saved successfully.');
      globalThis.alert('Blog post stored.');
    } catch (e) {
      setSubmitStatus('error');
      setSubmitMessage(e instanceof Error ? e.message : 'Failed to save blog post.');
      globalThis.alert("Blog post couldn't be saved.");
    }
  };

  if (authStatus === 'loading') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary-600" />
        <p className="text-sm text-gray-600">Checking admin session...</p>
      </div>
    );
  }

  if (authStatus === 'unauthenticated') {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-xl">
          <div className="mb-5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              ← Back to Admin
            </button>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50">
              <Shield className="h-6 w-6 text-primary-600" />
            </div>
          </div>

          <h1 className="mb-2 text-2xl font-extrabold text-gray-900">Blog Editor — Admin Sign In</h1>
          <p className="mb-6 text-sm text-gray-500">
            Same credentials as the Admin Panel (super admin or team member). Public blog reading stays open; only
            creating posts requires this sign-in.
          </p>

          {loginError && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="blog-design-login-email" className="mb-1 block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="blog-design-login-email"
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="admin@creditcardhunt.in"
                autoComplete="email"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label htmlFor="blog-design-login-password" className="mb-1 block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="blog-design-login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-12 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginSubmitting}
              className="w-full rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800 disabled:opacity-60"
            >
              {loginSubmitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          onClick={() => onNavigate('admin')}
          className="text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          ← Back to Admin
        </button>
        <button
          type="button"
          onClick={() => onNavigate('form-design')}
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          ← Card Form
        </button>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-2">Blog Post Form</h1>
        {currentUser && (
          <p className="mb-4 text-xs text-gray-500">
            Signed in as <span className="font-semibold text-gray-700">{currentUser.email}</span> ({currentUser.role})
          </p>
        )}
        <div className="mb-6 flex justify-end">
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Logout
          </button>
        </div>

        <p className="mb-6 text-xs font-medium uppercase tracking-wide text-gray-400">Blog form — 5 fields</p>

        <div className="space-y-8">
          <FormSection number={1}>
            <FormField label="Title" fieldId="blog-title" value="" helper="Main headline for the article" />
          </FormSection>

          <FormSection number={2}>
            <FormField label="Sub title" fieldId="blog-subtitle" value="" helper="Supporting line under the title" />
          </FormSection>

          <FormSection number={3}>
            <label htmlFor="blog-body" className="block text-sm font-medium text-gray-700 mb-2">
              Body
            </label>
            <RichTextEditor id="blog-body" placeholder="Write the article body..." minHeightClass="min-h-[220px]" />
            <p className="mt-1.5 block text-xs text-gray-500">Rich text body shown on the blog detail page.</p>
          </FormSection>

          <FormSection number={4}>
            <label htmlFor="blog-faq" className="block text-sm font-medium text-gray-700 mb-2">
              FAQ
            </label>
            <RichTextEditor id="blog-faq" placeholder="Questions and answers..." minHeightClass="min-h-[180px]" />
            <p className="mt-1.5 block text-xs text-gray-500">FAQ section shown at the bottom of the blog detail page.</p>
          </FormSection>

          <FormSection number={5}>
            <FormField
              label="URL slug"
              fieldId="blog-slug"
              value=""
              helper="Lowercase, hyphens only (e.g. best-hdfc-travel-cards). Used as /blog/your-slug"
            />
          </FormSection>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={handleSubmitForm}
              disabled={submitStatus === 'saving'}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:from-primary-700 hover:to-primary-800 disabled:opacity-60"
            >
              {submitStatus === 'saving' ? 'Saving...' : 'Submit'}
            </button>
          </div>
          {submitStatus !== 'idle' && (
            <p
              className={`text-center text-sm ${
                submitStatus === 'success' ? 'text-emerald-600' : submitStatus === 'error' ? 'text-red-600' : 'text-gray-600'
              }`}
            >
              {submitMessage || (submitStatus === 'saving' ? 'Saving...' : '')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function FormSection({ number, children }: Readonly<{ number: number; children: ReactNode }>) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4 md:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white shadow-sm">
          {number}
        </span>
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Field {number}</span>
      </div>
      {children}
    </section>
  );
}

function FormField({ label, fieldId, value, helper }: Readonly<{ label: string; fieldId: string; value: string; helper: string }>) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-gray-700">{label}</span>
      <input
        id={fieldId}
        defaultValue={value}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
      />
      <span className="mt-1.5 block text-xs text-gray-500">{helper}</span>
    </label>
  );
}

function RichTextEditor({
  id,
  placeholder,
  minHeightClass,
}: Readonly<{ id: string; placeholder: string; minHeightClass: string }>) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [activeStates, setActiveStates] = useState({
    bold: false,
    italic: false,
    underline: false,
    paragraph: true,
    unorderedList: false,
    orderedList: false,
    strike: false,
  });

  const syncActiveStates = () => {
    const selection = globalThis.getSelection();
    if (!selection || !editorRef.current?.contains(selection.anchorNode)) return;

    const formatValue = String(document.queryCommandValue('formatBlock') || '').toLowerCase();
    setActiveStates({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      paragraph: formatValue.includes('p'),
      unorderedList: document.queryCommandState('insertUnorderedList'),
      orderedList: document.queryCommandState('insertOrderedList'),
      strike: document.queryCommandState('strikeThrough'),
    });
  };

  const runCommand = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    syncActiveStates();
  };

  const applyParagraph = () => {
    editorRef.current?.focus();
    document.execCommand('formatBlock', false, 'p');
    syncActiveStates();
  };

  const addLink = () => {
    const link = globalThis.prompt('Enter URL');
    if (link) {
      runCommand('createLink', link);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-2">
        <ToolbarButton active={activeStates.bold} icon={<Bold className="h-4 w-4" />} onClick={() => runCommand('bold')} />
        <ToolbarButton active={activeStates.italic} icon={<Italic className="h-4 w-4" />} onClick={() => runCommand('italic')} />
        <ToolbarButton active={activeStates.underline} icon={<Underline className="h-4 w-4" />} onClick={() => runCommand('underline')} />
        <span className="mx-1 h-5 w-px bg-gray-200" />
        <ToolbarButton active={activeStates.paragraph} text="P2" onClick={applyParagraph} />
        <span className="mx-1 h-5 w-px bg-gray-200" />
        <ToolbarButton active={activeStates.unorderedList} icon={<List className="h-4 w-4" />} onClick={() => runCommand('insertUnorderedList')} />
        <ToolbarButton active={activeStates.orderedList} icon={<ListOrdered className="h-4 w-4" />} onClick={() => runCommand('insertOrderedList')} />
        <ToolbarButton icon={<Link className="h-4 w-4" />} onClick={addLink} />
        <div className="ml-auto flex items-center gap-1">
          <ToolbarButton active={activeStates.strike} icon={<Strikethrough className="h-4 w-4" />} onClick={() => runCommand('strikeThrough')} />
          <ToolbarButton icon={<Maximize className="h-4 w-4" />} onClick={() => editorRef.current?.focus()} />
        </div>
      </div>
      <div
        id={id}
        ref={editorRef}
        contentEditable
        aria-label={placeholder}
        data-placeholder={placeholder}
        className={`editor-content w-full bg-white px-4 py-3 text-sm text-gray-800 focus:outline-none [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 ${minHeightClass}`}
        onFocus={syncActiveStates}
        onKeyUp={syncActiveStates}
        onMouseUp={syncActiveStates}
      />
    </div>
  );
}

function ToolbarButton({
  icon,
  text,
  active,
  onClick,
}: Readonly<{ icon?: ReactNode; text?: string; active?: boolean; onClick?: () => void }>) {
  return (
    <button
      type="button"
      onMouseDown={(event) => {
        event.preventDefault();
        onClick?.();
      }}
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold transition ${
        active ? 'bg-gray-900 text-white hover:bg-black' : 'text-gray-700 hover:bg-gray-200'
      }`}
    >
      {icon || text}
    </button>
  );
}
