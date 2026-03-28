import Link from 'next/link'
import { Plus, ThumbsUp, ThumbsDown, Edit } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { mockFaqArticles } from '@/lib/mock-data'
import { formatRelativeDate } from '@/lib/utils'

interface SearchParams {
  category?: string
  status?: string
}

export default async function FaqPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  let articles = mockFaqArticles
  if (searchParams.category) {
    articles = articles.filter((a) => a.category_id === searchParams.category)
  }
  if (searchParams.status === 'published') {
    articles = articles.filter((a) => a.is_published)
  } else if (searchParams.status === 'draft') {
    articles = articles.filter((a) => !a.is_published)
  }

  const publishedCount = mockFaqArticles.filter((a) => a.is_published).length
  const draftCount = mockFaqArticles.filter((a) => !a.is_published).length

  return (
    <div>
      <PageHeader
        title="Base de connaissances FAQ"
        description={`${publishedCount} publiés · ${draftCount} brouillons`}
        actions={
          <Link href="/faq/new">
            <Button>
              <Plus className="w-4 h-4" />
              Nouvel article
            </Button>
          </Link>
        }
      />

      {/* Filtres */}
      <div className="flex items-center gap-3 mb-4">
        <Link
          href="/faq"
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${!searchParams.status ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
        >
          Tous ({mockFaqArticles.length})
        </Link>
        <Link
          href="/faq?status=published"
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${searchParams.status === 'published' ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
        >
          Publiés ({publishedCount})
        </Link>
        <Link
          href="/faq?status=draft"
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${searchParams.status === 'draft' ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
        >
          Brouillons ({draftCount})
        </Link>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Titre</th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Catégorie</th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Statut</th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Votes</th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Mis à jour</th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {articles.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">
                  Aucun article trouvé
                </td>
              </tr>
            ) : (
              articles.map((article) => (
                <tr key={article.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{article.title}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-gray-500">{article.category_name ?? '—'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                      article.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {article.is_published ? 'Publié' : 'Brouillon'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 text-green-600">
                        <ThumbsUp className="w-3.5 h-3.5" />
                        {article.helpful_yes}
                      </span>
                      <span className="flex items-center gap-1 text-red-400">
                        <ThumbsDown className="w-3.5 h-3.5" />
                        {article.helpful_no}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-gray-400">{formatRelativeDate(article.updated_at)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/faq/${article.id}/edit`}
                      className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary-dark font-medium px-2.5 py-1.5 rounded-lg hover:bg-primary/5 transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Modifier
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
