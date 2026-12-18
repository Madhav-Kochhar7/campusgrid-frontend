import React from 'react'
import { motion } from 'framer-motion'
import JobSubmitForm from '../components/jobs/JobSubmitForm'

export default function SubmitJobPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8 py-10 cg-gutter max-w-6xl mx-auto"
    >
      <div className="border-b border-line pb-5">
        <h1 className="cg-section-title text-text">Submit job</h1>
        <p className="text-[14px] text-text-2 mt-2 max-w-2xl leading-relaxed">
          Package your workload as a container and dispatch it to an available compute node in the
          campus grid. Enable parallel orchestration to shard workloads across multiple machines.
        </p>
      </div>

      <JobSubmitForm />
    </motion.div>
  )
}
