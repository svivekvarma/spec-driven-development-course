import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white">PlayBook</h1>
        <p className="text-slate-400 mt-2">Team management for rec league coaches</p>
      </div>
      <SignUp />
    </div>
  )
}
