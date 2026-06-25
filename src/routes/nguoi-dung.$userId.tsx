import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { getUser } from '../server/user-functions'

export const userQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: ['users', userId],
    queryFn: () => getUser({ data: userId }),
  })

export const Route = createFileRoute('/nguoi-dung/$userId')({
  loader: async ({ params, context }) => {
    await context.queryClient.ensureQueryData(userQueryOptions(params.userId))
  },
  component: UserDetail,
})

function UserDetail() {
  const { userId } = Route.useParams()
  const userQuery = useSuspenseQuery(userQueryOptions(userId))
  const user = userQuery.data

  return (
    <div className="min-h-screen bg-slate-950 p-8 text-slate-100">
      <div className="max-w-2xl mx-auto">
        <Link
          to="/"
          className="text-blue-400 hover:text-blue-300 mb-6 inline-block font-semibold"
        >
          ← Back to List
        </Link>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 shadow-3xl">
          <div className="flex items-center gap-6 mb-8">
            <div className="w-24 h-24 bg-linear-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-3xl font-bold shadow-lg shadow-blue-500/20">
              {user.hoTen.charAt(0)}
            </div>
            <div>
              <h1 className="text-4xl font-black text-white mb-1 uppercase tracking-tight">
                {user.hoTen}
              </h1>
              <span className="px-3 py-1 bg-blue-500/10 text-blue-400 border border-purple-500/20 rounded-full text-sm font-bold">
                {user.vaiTro}
              </span>
            </div>
          </div>

          <div className="grid gap-6">
            <DetailItem label="Username" value={user.tenDangNhap} />
            <DetailItem label="Email Address" value={user.email} />
            <DetailItem label="Phone Number" value={user.soDienThoai} />
            <DetailItem label="Status" value={user.trangThai} isStatus />
            <DetailItem
              label="Created At"
              value={new Date(user.ngayTao).toLocaleDateString('vi-VN')}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function DetailItem({
  label,
  value,
  isStatus,
}: {
  label: string
  value: string
  isStatus?: boolean
}) {
  return (
    <div className="flex flex-col border-b border-slate-800 pb-4 last:border-0 last:pb-0">
      <span className="text-slate-500 text-sm font-medium uppercase tracking-widest mb-1">
        {label}
      </span>
      <span
        className={`text-lg font-semibold ${isStatus ? 'text-emerald-400' : 'text-slate-100'}`}
      >
        {value}
      </span>
    </div>
  )
}
