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
import { canWriteBlog } from '../utils/collectionPermissions';

interface NavigateProp {
  onNavigate: (page: string, filter?: string) => void;
}

interface BlogPageProps extends NavigateProp {
  slug: string;
}

type Post = {
  _id: string;
  title: string;
  subtitle: string;
  slug: string;
  bodyHtml: string;
  faqHtml: string;
  createdAt?: string;
};

export default function BlogPage({ onNavigate, slug }: Readonly<BlogPageProps>) {
  const [list, setList] = useState<Post[] | null>(null);
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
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
  }, [slug]);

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

          {error && list.length === 0 && <p className="text-sm text-amber-700 mb-4">{error}</p>}
          {list.length === 0 ? (
            <p className="text-sm text-gray-500">No posts published yet. Check back soon.</p>
          ) : (
            <ul className="space-y-10">
              {list.map((item) => (
                <li key={item._id} className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
                  <article>
                    <header className="mb-6">
                      <h2 className="text-xl md:text-2xl font-extrabold text-gray-900">
                        {item.title || 'Untitled'}
                      </h2>
                      {item.subtitle ? <p className="text-base text-gray-600 mt-2">{item.subtitle}</p> : null}
                    </header>
                    <BlogPostContent bodyHtml={item.bodyHtml} faqHtml={item.faqHtml} />
                  </article>
                </li>
              ))}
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

          <BlogPostContent bodyHtml={post.bodyHtml} faqHtml={post.faqHtml} />

          <p className="mt-10 text-sm text-gray-500">
            <button
              type="button"
              onClick={() => onNavigate('blog')}
              className="font-semibold text-primary-600 hover:text-primary-700"
            >
              ← All blogs
            </button>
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

function BlogPostContent({ bodyHtml, faqHtml }: Readonly<{ bodyHtml?: string; faqHtml?: string }>) {
  return (
    <>
      <section className="mb-8" aria-label="Article body">
        <div
          className="blog-body text-gray-800 text-sm leading-relaxed space-y-4 [&_p]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-6 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary-600 [&_a]:underline"
          dangerouslySetInnerHTML={{
            __html: bodyHtml?.trim()
              ? bodyHtml
              : '<p class="text-gray-500">No article body was added for this post.</p>',
          }}
        />
      </section>

      {faqHtml?.trim() ? (
        <section className="pt-6 border-t border-gray-200" aria-label="FAQ">
          <h3 className="text-base font-bold text-gray-900 mb-3">FAQ</h3>
          <div
            className="blog-faq text-gray-800 text-sm leading-relaxed space-y-4 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary-600 [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: faqHtml }}
          />
        </section>
      ) : null}
    </>
  );
}

interface BlogAdminUserShape {
  name: string;
  email: string;
  role: 'super-admin' | 'team-member';
  collectionPermissions?: Array<{ collection: string; access: 'read' | 'write' }>;
}

export function BlogDesignPage({ onNavigate }: Readonly<NavigateProp>) {
  const [authStatus, setAuthStatus] = useState<'loading' | 'unauthenticated' | 'authenticated' | 'forbidden'>('loading');
  const [currentUser, setCurrentUser] = useState<BlogAdminUserShape | null>(null);
  const [loginError, setLoginError] = useState('');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  const [publishedSlug, setPublishedSlug] = useState('');

  const applySession = (user: {
    name: string;
    email: string;
    role: 'super-admin' | 'team-member';
    collectionPermissions?: Array<{ collection: string; access: 'read' | 'write' }>;
  }) => {
    if (!canWriteBlog(user)) {
      setCurrentUser({
        name: user.name,
        email: user.email,
        role: user.role,
        collectionPermissions: user.collectionPermissions,
      });
      setAuthStatus('forbidden');
      return;
    }
    setCurrentUser({
      name: user.name,
      email: user.email,
      role: user.role,
      collectionPermissions: user.collectionPermissions,
    });
    setAuthStatus('authenticated');
  };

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
          applySession(me.data);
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
      applySession(res.data.user);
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

  const clearBlogForm = () => {
    ['blog-title', 'blog-subtitle', 'blog-slug'].forEach((id) => {
      const el = document.getElementById(id) as HTMLInputElement | null;
      if (el) el.value = '';
    });
    ['blog-body', 'blog-faq'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '';
    });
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

      const savedSlug = payload.slug;
      setPublishedSlug(savedSlug);
      setSubmitStatus('success');
      setSubmitMessage('Blog post published. It is now visible on the public Blog page.');
      clearBlogForm();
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

          <h1 className="mb-2 text-2xl font-extrabold text-gray-900">Blog Form — Admin Sign In</h1>
          <p className="mb-6 text-sm text-gray-500">
            Sign in with your internal-tss admin account. Posts you publish appear on the public Blog page for everyone to read.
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
              {loginSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (authStatus === 'forbidden') {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8">
          <AlertTriangle className="mx-auto mb-4 h-10 w-10 text-amber-600" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">Blog Form access required</h1>
          <p className="text-sm text-gray-600 mb-6">
            Your account does not have <strong>write</strong> permission on the Blog collection. Ask a super admin to
            grant Blog access in Team settings.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            ← Back to Admin
          </button>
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
          onClick={() => onNavigate('blog')}
          className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          View public blog
        </button>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-2">Blog Form</h1>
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
          {submitStatus === 'success' && publishedSlug ? (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => onNavigate('blog', publishedSlug)}
                className="rounded-xl border border-primary-200 bg-primary-50 px-5 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-100"
              >
                View post on public blog
              </button>
            </div>
          ) : null}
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
