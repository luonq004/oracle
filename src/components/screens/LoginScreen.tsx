import React from 'react'
import { motion } from 'framer-motion'
import { User, Lock, LogIn, Compass } from 'lucide-react'

interface LoginScreenProps {
  onLogin: () => void
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [isLoading, setIsLoading] = React.useState(false)
  const [shake, setShake] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!username.trim() || !password.trim()) {
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }

    setIsLoading(true)
    setTimeout(() => {
      onLogin()
    }, 800)
  }

  return (
    <div className="relative flex flex-col min-h-screen items-center justify-center overflow-hidden bg-slate-50 p-4">
      {/* Animated gradient orbs */}
      <motion.div
        className="pointer-events-none absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-300/20 blur-[130px]"
        animate={{
          x: [0, 60, -30, 0],
          y: [0, -40, 50, 0],
          scale: [1, 1.15, 0.95, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' as const }}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-32 right-0 h-[450px] w-[450px] rounded-full bg-purple-300/20 blur-[120px]"
        animate={{
          x: [0, -50, 40, 0],
          y: [0, 30, -60, 0],
          scale: [1, 0.9, 1.1, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' as const }}
      />
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/3 h-[350px] w-[350px] -translate-x-1/2 rounded-full bg-emerald-300/15 blur-[100px]"
        animate={{
          x: [0, 40, -40, 0],
          y: [0, -50, 30, 0],
          scale: [1, 1.2, 0.85, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' as const }}
      />

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' as const }}
        className="relative z-10 w-full max-w-md px-4"
      >
        <motion.div
          animate={shake ? { x: [-12, 12, -8, 8, -4, 4, 0] } : {}}
          transition={{ duration: 0.5 }}
        >
          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-8 shadow-xl shadow-slate-200/80 backdrop-blur-xl sm:p-10">
            {/* Logo / Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' as const, stiffness: 200, damping: 15 }}
              className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 shadow-md shadow-blue-600/20"
            >
              <Compass className="h-8 w-8 text-white" />
            </motion.div>

            {/* Title */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mb-8 text-center"
            >
              <h1 className="text-2xl font-bold text-slate-800">
                Hệ thống Quản lý Tour
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Đăng nhập để tiếp tục
              </p>
            </motion.div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username field */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.4 }}
              >
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-sm font-medium text-slate-600"
                >
                  Tên đăng nhập
                </label>
                <div className="group relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <User className="h-4.5 w-4.5 text-slate-400 transition-colors group-focus-within:text-blue-600" />
                  </div>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Nhập tên đăng nhập"
                    disabled={isLoading}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all duration-200 hover:border-slate-300 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10 disabled:opacity-50"
                  />
                </div>
              </motion.div>

              {/* Password field */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
              >
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-600"
                >
                  Mật khẩu
                </label>
                <div className="group relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Lock className="h-4.5 w-4.5 text-slate-400 transition-colors group-focus-within:text-blue-600" />
                  </div>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    disabled={isLoading}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all duration-200 hover:border-slate-300 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10 disabled:opacity-50"
                  />
                </div>
              </motion.div>

              {/* Submit button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.4 }}
              >
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative mt-2 flex w-full items-center justify-center gap-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all duration-200 hover:from-blue-500 hover:to-blue-400 hover:shadow-blue-500/30 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70"
                >
                  {isLoading ? (
                    <>
                      <motion.div
                        className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white"
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 0.7,
                          repeat: Infinity,
                          ease: 'linear' as const,
                        }}
                      />
                      <span>Đang đăng nhập...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      <span>Đăng nhập</span>
                    </>
                  )}
                </button>
              </motion.div>
            </form>

            {/* Login Hint */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="mt-6 rounded-lg border border-slate-200/80 bg-slate-100/50 px-4 py-3 text-center"
            >
              <p className="text-xs text-slate-600">
                <span className="mr-1.5 inline-block rounded bg-emerald-100 px-1.5 py-0.5 font-semibold uppercase text-emerald-700">
                  Lưu ý
                </span>
                Đăng nhập bằng tài khoản được cấp để truy cập hệ thống
              </p>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="mt-6 text-center text-xs text-slate-400"
      >
        © 2026 Tour Management System
      </motion.p>
    </div>
  )
}
