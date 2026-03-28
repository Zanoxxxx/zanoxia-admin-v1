'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Save } from 'lucide-react'
import type { FaqCategory } from '@/types/admin'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const schema = z.object({
  title: z.string().min(3, 'Titre requis'),
  content: z.string().min(10, 'Contenu requis'),
  category_id: z.string().optional(),
  is_published: z.boolean(),
})

type FormData = z.infer<typeof schema>

interface ArticleEditorProps {
  categories: FaqCategory[]
  initialData?: Partial<FormData & { id: string }>
}

function parseMarkdown(text: string): string {
  return text
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold mt-3 mb-1">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold mt-4 mb-1">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold mt-4 mb-2">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/\n\n/g, '</p><p class="mt-2">')
    .replace(/^(?!<[h|l])(.+)$/gm, '<p class="mt-1">$1</p>')
}

export function ArticleEditor({ categories, initialData }: ArticleEditorProps) {
  const router = useRouter()
  const [showPreview, setShowPreview] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initialData?.title ?? '',
      content: initialData?.content ?? '',
      category_id: initialData?.category_id ?? '',
      is_published: initialData?.is_published ?? false,
    },
  })

  const content = watch('content')
  const isPublished = watch('is_published')

  const onSubmit = async (data: FormData) => {
    setIsSaving(true)
    // En production : POST ou PATCH /api/admin/faq/articles
    await new Promise((r) => setTimeout(r, 600))
    console.log('Article sauvegardé', data)
    setIsSaving(false)
    router.push('/faq')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        label="Titre de l'article"
        placeholder="Ex: Comment modifier les horaires de l'agent ?"
        error={errors.title?.message}
        {...register('title')}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Catégorie</label>
        <select
          {...register('category_id')}
          className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        >
          <option value="">Sans catégorie</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-sm font-medium text-gray-700">Contenu (Markdown)</label>
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 px-2.5 py-1 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showPreview ? 'Éditer' : 'Prévisualiser'}
          </button>
        </div>
        {showPreview ? (
          <div
            className="min-h-48 p-4 border border-gray-200 rounded-lg bg-gray-50 prose prose-sm max-w-none text-sm text-gray-700"
            dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
          />
        ) : (
          <textarea
            {...register('content')}
            rows={12}
            placeholder="# Titre principal&#10;&#10;## Sous-section&#10;&#10;Votre contenu ici..."
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        )}
        {errors.content && <p className="text-xs text-red-500 mt-1">{errors.content.message}</p>}
      </div>

      <div className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg bg-gray-50">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <div
            role="checkbox"
            aria-checked={isPublished}
            onClick={() => setValue('is_published', !isPublished)}
            className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${isPublished ? 'bg-green-500' : 'bg-gray-300'}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isPublished ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </div>
          <span className="text-sm font-medium text-gray-700">
            {isPublished ? 'Publié' : 'Brouillon'}
          </span>
        </label>
        <span className="text-xs text-gray-400">
          {isPublished ? 'Visible par les restaurateurs' : 'Invisible pour les clients'}
        </span>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push('/faq')}
        >
          Annuler
        </Button>
        <Button type="submit" isLoading={isSaving}>
          <Save className="w-4 h-4" />
          Sauvegarder
        </Button>
      </div>
    </form>
  )
}
