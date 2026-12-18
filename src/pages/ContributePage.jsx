import React, { useState, useMemo } from 'react'
import { CodeBlock, Badge, Button } from '../components/ui/index'
import { NodeGrid } from '../components/nodes/index'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useAvailableNodes } from '../hooks/useNodes'
import { normalizeNode } from '../utils/normalize'
import { getApiBaseUrl } from '../api/env'
import {
  Copy,
  Check,
  Terminal,
  ShieldCheck,
  Activity,
  ExternalLink,
} from 'lucide-react'

const REPO_URL = 'https://github.com/Madhav-Kochhar7/campusgrid'
const SCHEDULER_URL = getApiBaseUrl()

export default function ContributePage() {
  const { token, user } = useAuth()
  const { addToast } = useToast()
  const { data: rawNodes, isLoading: nodesLoading } = useAvailableNodes()
  const [copied, setCopied] = useState(false)

  const nodes = useMemo(() => (rawNodes || []).map(normalizeNode), [rawNodes])

  const handleCopy = () => {
    if (!token) {
      addToast('Sign in to generate an authentication token', 'warning')
      return
    }
    navigator.clipboard.writeText(token)
    setCopied(true)
    addToast('Session token copied to clipboard', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-10 max-w-5xl mx-auto py-10 cg-gutter">
      {/* Page Header */}
      <div className="border-b border-line pb-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <h1 className="cg-section-title text-text">Join the Grid</h1>
          <Badge color="mint">Agent v1.0</Badge>
          {user?.role && <Badge color="gray">{user.role}</Badge>}
        </div>
        <p className="text-[15px] text-text-2 max-w-3xl leading-relaxed">
          Securely contribute your idle compute resources to the CampusGrid network. Nodes run
          workloads inside isolated Docker sandboxes with zero host filesystem access.
        </p>
      </div>

      {/* 3-Module Vertical Timeline */}
      <div className="space-y-6">
        {/* Module 01: Agent Deployment */}
        <section className="bg-surface border border-line rounded-none p-6 md:p-10">
          <div className="flex flex-col md:flex-row gap-6 md:gap-8">
            <div className="w-14 h-14 bg-bg border border-line flex items-center justify-center text-mint shrink-0">
              <Terminal size={24} />
            </div>

            <div className="flex-1 min-w-0 space-y-6">
              <div>
                <p className="font-mono text-[12px] text-mint uppercase tracking-wider mb-1">
                  Module 01
                </p>
                <h2 className="text-[22px] font-semibold text-text">Agent Deployment</h2>
                <p className="text-[14px] text-text-2 mt-2 leading-relaxed max-w-2xl">
                  Initialize the CampusGrid agent on your machine. Make sure{' '}
                  <span className="text-text font-medium">Python 3.10+</span> and{' '}
                  <span className="text-text font-medium">Docker Desktop</span> are installed and
                  running before starting the agent.
                </p>
              </div>

              <div>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 h-10 px-5 rounded-full border border-line bg-bg text-[14px] font-medium text-text hover:bg-surface-2 transition-colors"
                >
                  <ExternalLink size={15} />
                  <span>View Setup Guide on GitHub</span>
                </a>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-[12px] font-mono text-text-3 uppercase tracking-wider mb-2">
                    1 — Clone &amp; Navigate
                  </p>
                  <CodeBlock
                    code={`git clone ${REPO_URL}.git\ncd campusgrid/agent`}
                    language="bash"
                  />
                </div>
                <div>
                  <p className="text-[12px] font-mono text-text-3 uppercase tracking-wider mb-2">
                    2 — Initialize Environment
                  </p>
                  <CodeBlock
                    code={`python -m venv venv\n.\\venv\\Scripts\\Activate.ps1   # Windows\nsource venv/bin/activate        # macOS / Linux\npip install -r requirements.txt`}
                    language="bash"
                  />
                </div>
                <div>
                  <p className="text-[12px] font-mono text-text-3 uppercase tracking-wider mb-2">
                    3 — Start the Agent
                  </p>
                  <CodeBlock code="py agent.py" language="bash" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Module 02: Grid Authentication */}
        <section className="bg-surface border border-line rounded-none p-6 md:p-10">
          <div className="flex flex-col md:flex-row gap-6 md:gap-8">
            <div className="w-14 h-14 bg-bg border border-line flex items-center justify-center text-mint shrink-0">
              <ShieldCheck size={24} />
            </div>

            <div className="flex-1 min-w-0 space-y-6">
              <div>
                <p className="font-mono text-[12px] text-mint uppercase tracking-wider mb-1">
                  Module 02
                </p>
                <h2 className="text-[22px] font-semibold text-text">Grid Authentication</h2>
                <p className="text-[14px] text-text-2 mt-2 leading-relaxed max-w-2xl">
                  Copy your authenticated <span className="font-mono text-text">USER_TOKEN</span>{' '}
                  into the agent&apos;s <span className="font-mono text-text">.env</span> file. On
                  first boot, the agent calls{' '}
                  <span className="font-mono text-text">/nodes/register</span> and persists its
                  long-lived node credentials automatically.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-bg border border-line p-5">
                <div className="min-w-0">
                  <p className="text-[12px] font-mono text-text-3 uppercase tracking-wider mb-1">
                    Infrastructure Token
                  </p>
                  <p className="text-[13px] text-text-2 font-mono truncate">
                    {token ? `${token.slice(0, 24)}...${token.slice(-8)}` : 'No active session token'}
                  </p>
                </div>
                <Button
                  variant="primary"
                  onClick={handleCopy}
                  disabled={!token}
                  icon={copied ? <Check size={15} /> : <Copy size={15} />}
                >
                  {copied ? 'Copied' : 'Get My Token'}
                </Button>
              </div>

              <CodeBlock
                code={`SCHEDULER_URL=${SCHEDULER_URL}\nUSER_TOKEN=YOUR_PRIVATE_TOKEN_HERE`}
                language="env"
              />
            </div>
          </div>
        </section>

        {/* Module 03: Status Verification */}
        <section className="bg-surface border border-line rounded-none p-6 md:p-10">
          <div className="flex flex-col md:flex-row gap-6 md:gap-8">
            <div className="w-14 h-14 bg-bg border border-line flex items-center justify-center text-mint shrink-0">
              <Activity size={24} />
            </div>

            <div className="flex-1 min-w-0 space-y-6">
              <div>
                <p className="font-mono text-[12px] text-mint uppercase tracking-wider mb-1">
                  Module 03
                </p>
                <h2 className="text-[22px] font-semibold text-text">Status Verification</h2>
                <p className="text-[14px] text-text-2 mt-2 leading-relaxed max-w-2xl">
                  Inspect the agent console output or daemon logs to verify node registration and
                  periodic heartbeats. Online nodes appear below in real time.
                </p>
              </div>

              <CodeBlock
                code={`# Run directly in foreground\npython agent.py\n\n# Or inspect systemd logs if installed as a service\nsudo systemctl status campusgrid\nsudo journalctl -u campusgrid -f`}
                language="bash"
              />

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <p className="text-[12px] font-mono text-text-3 uppercase tracking-wider">
                    Live Contributed Nodes
                  </p>
                  <Badge color={nodes.length > 0 ? 'mint' : 'gray'}>
                    {nodes.length} online
                  </Badge>
                </div>
                <NodeGrid nodes={nodes} loading={nodesLoading} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
