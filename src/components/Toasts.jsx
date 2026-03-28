import React from 'react'
import { useData } from '../context/DataContext'
import { CheckCircle, AlertCircle, Info } from 'lucide-react'

export default function Toasts() {
  const { toasts } = useData()

  const icons = {
    success: <CheckCircle size={16} color="var(--green)" />,
    error: <AlertCircle size={16} color="var(--red)" />,
    info: <Info size={16} color="var(--gold2)" />,
  }

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          {icons[t.type] || icons.info}
          {t.message}
        </div>
      ))}
    </div>
  )
}
