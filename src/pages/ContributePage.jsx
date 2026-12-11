/**
 * Grid Contribution Portal
 * ========================
 * The "Join the Grid" page provides instructions and tools for users to 
 * contribute their own hardware (laptops, servers) as compute nodes.
 * 
 * Flow:
 * 1. Agent Deployment: Script-based installation of the CampusGrid daemon.
 * 2. Grid Authentication: Linking physical hardware to a user account via JWT.
 * 3. Status Verification: Diagnostic commands to confirm connectivity.
 */

import React, { useState } from 'react'
import { CodeBlock, Badge } from '../components/ui/index'
import { useAuth } from '../context/AuthContext'
import { Copy, Check, Terminal, ShieldCheck, Activity, ExternalLink } from 'lucide-react'
import { motion } from 'framer-motion'

export default function ContributePage() {
  // Retrieve the current user's session token for the CLI authentication step
  const { token } = useAuth()
  const [copied, setCopied] = useState(false)

  /**
   * Copies the current session JWT to the clipboard.
   * This token is required by the agent during the authentication module.
   */
  const handleCopy = () => {
    if (!token) return
    navigator.clipboard.writeText(token)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
      className="space-y-12 max-w-5xl mx-auto py-10 cg-gutter"
    >
      {/* Page Header: Value Proposition and Security Disclaimer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}
        className="border-b border-line pb-10 relative overflow-hidden"
      >
        <div className="flex items-center gap-4 mb-6">
          <h1 className="text-4xl font-black text-text tracking-tighter uppercase italic">
            Join the Grid
            <span className="text-mint ml-1 inline-block animate-pulse text-2xl">_</span>
          </h1>
          <Badge color="blue">vGrid 4.2 Stable</Badge>
        </div>
        <p className="text-[15px] text-text-2 mt-2 font-medium leading-relaxed max-w-3xl">
          Securely contribute your idle compute resources to a distributed network of researchers.
          CampusGrid nodes run in high-isolation sandboxes with zero host access, ensuring your security while you earn power credits.
        </p>
      </motion.div>

      <div className="space-y-10 relative">
        {/* Visual timeline vertical connector line */}
        <div className="absolute left-[39px] top-10 bottom-20 w-px bg-line" />

        {/* Module 01: Host Preparation and Installation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
          className="bg-surface border border-line rounded-[2.5rem] p-10 relative group transition-all hover:bg-surface-2"
        >
          <div className="flex gap-10">
            <div className="mt-1 shrink-0 relative z-10">
              <div className="w-[80px] h-[80px] rounded-3xl bg-bg border border-line flex items-center justify-center text-mint">
                <Terminal size={32} />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-4 mb-4">
                <p className="text-[11px] font-black text-text-3 tracking-[0.4em] uppercase">Module 01</p>
                <div className="h-px flex-1 bg-line" />
              </div>
              <h2 className="text-2xl font-black text-text mb-4 uppercase tracking-tight">Agent Deployment</h2>
              <p className="text-[14px] text-text-2 mb-8 leading-relaxed max-w-2xl font-medium">
                Follow the setup instructions in the GitHub repository to initialize the CampusGrid agent on your machine. You'll need <span className="text-text">Python 3.10+</span> and <span className="text-text">Docker Desktop</span> running before you begin.
              </p>

              {/* GitHub repo link */}
              <a
                href="https://github.com/Madhav-Kochhar7/campusgrid-frontend"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-6 py-3.5 mb-8 rounded-2xl bg-bg border border-line text-text text-[13px] font-black uppercase tracking-widest hover:bg-surface-2 transition-all group/link"
              >
                <ExternalLink size={16} />
                View Setup Guide on GitHub
              </a>

              {/* Quick reference commands */}
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-[10px] text-text-3 mb-3 font-black uppercase tracking-[0.2em] px-1">1 — Clone & Navigate</label>
                  <CodeBlock
                    code={`git clone https://github.com/Madhav-Kochhar7/campusgrid-frontend.git\ncd campusgrid/agent`}
                    language="bash"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-text-3 mb-3 font-black uppercase tracking-[0.2em] px-1">2 — Initialize Environment</label>
                  <CodeBlock
                    code={`python -m venv venv\n.\\venv\\Scripts\\Activate.ps1   # Windows\nsource venv/bin/activate        # macOS / Linux\npip install -r requirements.txt`}
                    language="powershell"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-text-3 mb-3 font-black uppercase tracking-[0.2em] px-1">3 — Start the Agent</label>
                  <CodeBlock
                    code="py agent.py"
                    language="powershell"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Module 02: Infrastructure Security and Keys */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-surface border border-line rounded-[2.5rem] p-10 relative group transition-all hover:bg-surface-2"
        >
          <div className="flex gap-10">
            <div className="mt-1 shrink-0 relative z-10">
              <div className="w-[80px] h-[80px] rounded-3xl bg-bg border border-line flex items-center justify-center text-mint">
                <ShieldCheck size={32} />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-4 mb-4">
                <p className="text-[11px] font-black text-text-3 tracking-[0.4em] uppercase">Module 02</p>
                <div className="h-px flex-1 bg-line" />
              </div>
              <h2 className="text-2xl font-black text-text mb-4 uppercase tracking-tight">Grid Authentication</h2>
              <p className="text-[14px] text-text-2 mb-8 leading-relaxed max-w-2xl font-medium">
                Assign your unique infrastructure token to the local agent. This links your physical node to your account for credit tracking and job targeting.
              </p>

              <div className="flex flex-col gap-6">
                {/* Visual UI for obtaining the user's private token */}
                <div className="flex items-center justify-between bg-bg rounded-2xl border border-line p-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-text-3 font-black uppercase tracking-[0.2em] mb-1">Infrastructure Key</span>
                    <span className="text-text-2 text-xs font-medium">Securely links your hardware to your account.</span>
                  </div>
                  <button
                    onClick={handleCopy}
                    className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all ${copied ? 'bg-surface-2 text-mint border border-line' : 'bg-invert-bg text-invert-text active:scale-95'
                      }`}
                  >
                    {copied ? (
                      <><Check size={16} /> Copied!</>
                    ) : (
                      <><Copy size={16} /> Get My Token</>
                    )}
                  </button>
                </div>

                {/* Example environment configuration for the agent */}
                <div className="bg-bg rounded-2xl border border-line overflow-hidden">
                  <div className="px-5 py-3 bg-surface-2 border-b border-line flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-text-3" />
                    <span className="text-[10px] text-text-2 font-bold uppercase tracking-widest">Environment Overrides (.env)</span>
                  </div>
                  <CodeBlock
                    code={`SCHEDULER_URL=https://api.grid.campus.edu\nUSER_TOKEN=YOUR_PRIVATE_TOKEN_HERE`}
                    language="env"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Module 03: Telemetry and Health Verification */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }}
          className="bg-surface border border-line rounded-[2.5rem] p-10 relative group transition-all hover:bg-surface-2"
        >
          <div className="flex gap-10">
            <div className="mt-1 shrink-0 relative z-10">
              <div className="w-[80px] h-[80px] rounded-3xl bg-bg border border-line flex items-center justify-center text-mint">
                <Activity size={32} />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-4 mb-4">
                <p className="text-[11px] font-black text-text-3 tracking-[0.4em] uppercase">Module 03</p>
                <div className="h-px flex-1 bg-line" />
              </div>
              <h2 className="text-2xl font-black text-text mb-4 uppercase tracking-tight">Status verification</h2>
              <p className="text-[14px] text-text-2 mb-8 leading-relaxed max-w-2xl font-medium">
                Monitor the agent's stdout to verify successful grid integration. Once active, your machine will appear in the cluster health overview.
              </p>

              <div>
                <label className="block text-[10px] text-text-3 mb-3 font-black uppercase tracking-[0.2em] px-1">Health Check Diagnostics</label>
                <CodeBlock
                  code={`# Verify daemon status\nsudo systemctl status campusgrid\n\n# Observe live dispatch cycles\nsudo journalctl -u campusgrid -f`}
                  language="bash"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
