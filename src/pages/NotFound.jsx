import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EmptyState, Button } from '../components/ui'

export default function NotFound() {
  return (
    <div className="card">
      <EmptyState
        icon={Compass}
        title="This page wandered off"
        message="We couldn't find what you were looking for. Let's get you back home."
        action={
          <Button as={Link} to="/">
            Back to dashboard
          </Button>
        }
      />
    </div>
  )
}
