import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bold, Italic, Link, List, ListOrdered, Maximize, Strikethrough, Underline } from 'lucide-react';

export type BlogFormValues = {
  title: string;
  subtitle: string;
  bodyHtml: string;
  faqHtml: string;
  slug: string;
};

export function emptyBlogFormValues(): BlogFormValues {
  return { title: '', subtitle: '', bodyHtml: '', faqHtml: '', slug: '' };
}

export function blogFormValuesFromDoc(doc: Record<string, unknown>): BlogFormValues {
  return {
    title: String(doc.title ?? ''),
    subtitle: String(doc.subtitle ?? ''),
    bodyHtml: String(doc.bodyHtml ?? ''),
    faqHtml: String(doc.faqHtml ?? ''),
    slug: String(doc.slug ?? ''),
  };
}

export function normalizeBlogSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export function readBlogFormValues(idPrefix: string): BlogFormValues {
  const input = (field: string) => {
    const el = document.getElementById(`${idPrefix}-${field}`) as HTMLInputElement | null;
    return el?.value?.trim() || '';
  };
  const html = (field: string) => {
    const el = document.getElementById(`${idPrefix}-${field}`);
    return el?.innerHTML?.trim() || '';
  };
  return {
    title: input('title'),
    subtitle: input('subtitle'),
    slug: input('slug'),
    bodyHtml: html('body'),
    faqHtml: html('faq'),
  };
}

export function blogFormToPayload(values: BlogFormValues): Record<string, unknown> {
  return {
    docType: 'post',
    title: values.title,
    subtitle: values.subtitle,
    bodyHtml: values.bodyHtml,
    faqHtml: values.faqHtml,
    slug: normalizeBlogSlug(values.slug),
  };
}

interface BlogFormEditorProps {
  idPrefix: string;
  formKey: string;
  initialValues: BlogFormValues;
}

export function BlogFormEditor({ idPrefix, formKey, initialValues }: Readonly<BlogFormEditorProps>) {
  return (
    <div key={formKey} className="space-y-6">
      <FormSection number={1}>
        <FormField
          label="Title"
          fieldId={`${idPrefix}-title`}
          value={initialValues.title}
          helper="Main headline for the article"
        />
      </FormSection>

      <FormSection number={2}>
        <FormField
          label="Sub title"
          fieldId={`${idPrefix}-subtitle`}
          value={initialValues.subtitle}
          helper="Supporting line under the title"
        />
      </FormSection>

      <FormSection number={3}>
        <label htmlFor={`${idPrefix}-body`} className="block text-sm font-medium text-gray-700 mb-2">
          Body
        </label>
        <RichTextEditor
          id={`${idPrefix}-body`}
          initialHtml={initialValues.bodyHtml}
          placeholder="Write the article body..."
          minHeightClass="min-h-[180px]"
        />
        <p className="mt-1.5 block text-xs text-gray-500">Rich text body shown on the public blog page.</p>
      </FormSection>

      <FormSection number={4}>
        <label htmlFor={`${idPrefix}-faq`} className="block text-sm font-medium text-gray-700 mb-2">
          FAQ
        </label>
        <RichTextEditor
          id={`${idPrefix}-faq`}
          initialHtml={initialValues.faqHtml}
          placeholder="Questions and answers..."
          minHeightClass="min-h-[140px]"
        />
        <p className="mt-1.5 block text-xs text-gray-500">FAQ section at the bottom of the blog post.</p>
      </FormSection>

      <FormSection number={5}>
        <FormField
          label="URL slug"
          fieldId={`${idPrefix}-slug`}
          value={initialValues.slug}
          helper="Lowercase, hyphens only (e.g. best-hdfc-travel-cards)"
        />
      </FormSection>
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

function FormField({
  label,
  fieldId,
  value,
  helper,
}: Readonly<{ label: string; fieldId: string; value: string; helper: string }>) {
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
  initialHtml,
  placeholder,
  minHeightClass,
}: Readonly<{ id: string; initialHtml?: string; placeholder: string; minHeightClass: string }>) {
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

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialHtml || '';
    }
  }, [id, initialHtml]);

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
        <ToolbarButton active={activeStates.paragraph} text="P" onClick={applyParagraph} />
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
