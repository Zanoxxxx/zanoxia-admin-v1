# CLAUDE.md — zanoxia-admin

## Commandes de développement

```bash
npm run dev      # Dev server (port 3001)
npm run build    # Build production
npm run lint     # ESLint
```

Dashboard accessible sur : http://localhost:3001

## Architecture Next.js 14 (App Router)

```
app/
  layout.tsx                    → SessionProvider NextAuth + providers TanStack Query
  page.tsx                      → Redirect vers /dashboard
  providers.tsx                 → Providers client-side
  globals.css
  login/page.tsx                → Page de connexion équipe ZanoxIA
  api/auth/[...nextauth]/       → Handler NextAuth
  (admin)/
    layout.tsx                  → Layout avec Sidebar + Header (auth requise)
    dashboard/page.tsx          → Stats globales, MRR, funnel conversion
    restaurants/
      page.tsx                  → Liste de tous les restaurants
      [id]/page.tsx             → Détail restaurant (infos, abonnement, tickets, call logs)
    tickets/
      page.tsx                  → Liste tickets support
      [id]/page.tsx             → Détail ticket + conversation
    faq/
      page.tsx                  → Liste articles FAQ
      new/page.tsx              → Création article
      [id]/edit/page.tsx        → Édition article
    team/page.tsx               → Gestion membres équipe ZanoxIA
    settings/page.tsx           → Paramètres

components/
  layout/Sidebar.tsx, Header.tsx, PageHeader.tsx
  stats/GlobalStatsCards.tsx, MrrChart.tsx, ConversionFunnel.tsx, AlertsSection.tsx, RecentRestaurants.tsx, RecentTickets.tsx
  restaurants/RestaurantTable.tsx, RestaurantFilters.tsx, RestaurantAssign.tsx, RestaurantInternalNotes.tsx, SetupBadge.tsx
  tickets/TicketTable.tsx, TicketFilters.tsx, TicketActions.tsx, TicketConversation.tsx
  faq/ArticleEditor.tsx
  team/TeamTable.tsx, TeamTableWrapper.tsx, InviteModal.tsx
  ui/Button.tsx, Card.tsx, DataTable.tsx, Input.tsx, Modal.tsx, Select.tsx, StatusBadge.tsx

lib/
  auth.ts              → NextAuthOptions (Credentials Provider → Supabase → zanoxia_team)
  supabase-server.ts   → createSupabaseServer() avec service role
  utils.ts             → helpers (cn, formatDate…)
  mock-data.ts         → données de démo (à supprimer quand API branchée)
```

## Authentification

NextAuth avec CredentialsProvider :
1. Appel `supabase.auth.signInWithPassword()`
2. Vérification `zanoxia_team` (is_active = true)
3. JWT NextAuth contient `role` et `teamId`

Rôles : `super_admin` | `support` | `commercial`

Session côté server components :
```ts
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
const session = await getServerSession(authOptions)
```

## Supabase

**Règle absolue** : le service role Supabase est utilisé UNIQUEMENT dans les Server Components et Route Handlers. Jamais côté client.

```ts
// lib/supabase-server.ts — à utiliser dans les Server Components uniquement
const supabase = createSupabaseServer()
const { data } = await supabase.from('restaurants').select('*')
```

## Stack UI

- TailwindCSS + shadcn/ui
- TanStack Query v5 (pour les Client Components)
- React Hook Form + Zod (formulaires)
- Recharts (graphiques MRR, stats)

## Variables d'environnement

```
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY   ← jamais exposé côté client
NEXTAUTH_SECRET
NEXTAUTH_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Conventions de code

- TypeScript strict — aucun `any`
- Les Server Components fetchen directement Supabase (pas via l'API NestJS)
- Les Client Components utilisent TanStack Query → `NEXT_PUBLIC_API_URL`
- Les notes internes (`is_internal = true`) ne sont jamais exposées aux restaurateurs
- Textes UI en français

## Permissions par rôle

| Page | super_admin | support | commercial |
|---|---|---|---|
| Dashboard global | ✓ | ✓ | ✓ |
| Liste restaurants | ✓ | ✓ | ✓ |
| Détail restaurant | ✓ | ✓ | lecture seule |
| Modifier abonnement | ✓ | ✗ | ✗ |
| Tickets support | ✓ | ✓ | ✗ |
| Call logs / transcripts | ✓ | ✓ | ✗ |
| FAQ | ✓ | ✓ | ✗ |
| Gestion équipe | ✓ | ✗ | ✗ |

## État actuel du code (mars 2026)

Implémenté :
- Auth NextAuth complet, layout admin avec sidebar/header
- Dashboard (stats avec mock-data), liste restaurants + détail, tickets (liste + détail), FAQ (liste + création + édition), gestion équipe, settings

À faire / en cours :
- Remplacer `lib/mock-data.ts` par des vraies requêtes Supabase/API
- Implémenter les guards de rôle sur les pages sensibles
- Pipeline commercial (conversion trial→payant)
