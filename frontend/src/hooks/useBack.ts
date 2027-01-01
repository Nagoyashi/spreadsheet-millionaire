import { useLocation, useNavigate } from 'react-router'

/** Goes one screen back, or to the start screen when there is nothing before this one. */
export function useBack(): () => void {
  const navigate = useNavigate()
  const { key } = useLocation()
  // "default" is the key of the first screen a visit starts on.
  return () => (key === 'default' ? navigate('/app') : navigate(-1))
}
