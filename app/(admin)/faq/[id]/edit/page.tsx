import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { ArticleEditor } from '@/components/faq/ArticleEditor'
import { Card } from '@/components/ui/Card'
import { mockFaqArticles, mockFaqCategories } from '@/lib/mock-data'

export default async function EditFaqArticlePage({
  params,
}: {
  params: { id: string }
}) {
  const article = mockFaqArticles.find((a) => a.id === params.id)
  if (!article) notFound()

  return (
    <div>
      <PageHeader
        title="Modifier l'article"
        description={article.title}
        actions={
          <Link href="/faq">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              Retour
            </Button>
          </Link>
        }
      />

      <div className="max-w-3xl">
        <Card>
          <ArticleEditor
            categories={mockFaqCategories}
            initialData={{
              id: article.id,
              title: article.title,
              content: article.content,
              category_id: article.category_id,
              is_published: article.is_published,
            }}
          />
        </Card>
      </div>
    </div>
  )
}
