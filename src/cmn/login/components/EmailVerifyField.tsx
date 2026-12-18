import { useState } from 'react'

import { Button } from '@/cmn/components/ui/button'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import { ApiError } from '@/cmn/services/apiClient'
import * as authService from '@/cmn/login/services/authService'
import type { EmailAuthPurpose } from '@/cmn/login/types/auth'

interface Props {
  /** 인증 목적. 서버가 목적별로 다른 조건을 건다. */
  purpose: EmailAuthPurpose
  email: string
  onEmailChange: (email: string) => void
  /**
   * 인증 상태가 바뀌면 불린다.
   * 인증을 마치면 쓰인 코드를, 풀리면 null 을 준다.
   * 아이디 찾기·비밀번호 재설정은 이 코드를 그대로 서버에 다시 보내 재확인받는다.
   */
  onVerified: (code: string | null) => void
  /** 입력란 라벨. 기본값은 '이메일'. */
  label?: string
}

/**
 * 이메일 + 인증코드 입력 묶음.
 *
 * 회원가입, 아이디 찾기, 비밀번호 재설정이 같은 절차를 쓰므로 한 곳에 모았다.
 * 이메일을 고치면 앞서 받은 인증은 무효가 된다.
 */
export default function EmailVerifyField({
  purpose,
  email,
  onEmailChange,
  onVerified,
  label = '이메일',
}: Props) {
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [verified, setVerified] = useState(false)
  const [message, setMessage] = useState('')

  /** 이메일을 고치면 이전 인증도 무효가 된다. */
  const handleEmailChange = (value: string) => {
    onEmailChange(value)
    setSent(false)
    setCode('')
    setVerified(false)
    setMessage('')
    onVerified(null)
  }

  const handleSend = async () => {
    try {
      await authService.sendEmailCode(email.trim(), purpose)
      setSent(true)
      setVerified(false)
      onVerified(null)
      setMessage('인증코드를 보냈습니다. 10분 안에 입력하세요.')
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : '인증코드 발송에 실패했습니다.')
    }
  }

  const handleVerify = async () => {
    const trimmed = code.trim()
    try {
      await authService.verifyEmailCode(email.trim(), trimmed, purpose)
      setVerified(true)
      setMessage('이메일 인증이 끝났습니다.')
      onVerified(trimmed)
    } catch (e) {
      setVerified(false)
      onVerified(null)
      setMessage(e instanceof ApiError ? e.message : '인증에 실패했습니다.')
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="email">{label}</Label>
      <div className="flex gap-2">
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(event) => handleEmailChange(event.target.value)}
          autoComplete="email"
          maxLength={200}
          required
        />
        <Button
          type="button"
          variant="outline"
          disabled={!email.includes('@') || verified}
          onClick={handleSend}
        >
          {sent ? '재발송' : '인증요청'}
        </Button>
      </div>

      {sent && !verified && (
        <div className="flex gap-2">
          <Input
            id="emailCode"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            inputMode="numeric"
            maxLength={10}
            placeholder="인증코드 6자리"
          />
          <Button type="button" variant="outline" onClick={handleVerify}>
            확인
          </Button>
        </div>
      )}

      {message && (
        <p className={verified ? 'text-sm text-emerald-600' : 'text-sm text-muted-foreground'}>
          {message}
        </p>
      )}
    </div>
  )
}
