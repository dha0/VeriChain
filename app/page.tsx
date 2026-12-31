"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Shield,
  QrCode,
  ArrowRight,
  Database,
  Cpu,
} from "lucide-react";
import { getContractReadOnly } from "@/lib/ethereum";
import { SystemCounters } from "@/types";

export default function HomePage() {
  const [counters, setCounters] = useState<SystemCounters>({
    totalUniversities: 0,
    totalStudents: 0,
    totalCredentials: 0,
    totalCompanies: 0,
    totalVerifications: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      // 1. Try server-side cached API for live count synchronized with Admin Console
      try {
        const apiRes = await fetch("/api/blockchain/stats");
        if (apiRes.ok) {
          const data = await apiRes.json();
          setCounters({
            totalUniversities: Number(data.universities || 0),
            totalStudents: Number(data.students || 0),
            totalCredentials: Number(data.credentials || 0),
            totalCompanies: Number(data.companies || 0),
            totalVerifications: Number(data.verifications || 0),
          });
          setIsLoading(false);
          return;
        }
      } catch (e) {
        // Fallback to client RPC
      }

      // 2. Direct client-side RPC query fallback
      try {
        const contract = getContractReadOnly();
        const res = await contract.getCounters();
        const totalU = Number(res.totalUniversities);
        const totalC = Number(res.totalCompanies);

        const LEGACY_TEST_CODES = new Set(["TEST-UNI-001", "CIT", "CIT0107", "INFY-BLR-01", "TCS-MUM-01"]);
        let validU = 0;
        for (let i = 1; i <= totalU; i++) {
          try {
            const u = await contract.getUniversity(i);
            const code = (u.universityCode || "").trim().toUpperCase();
            if (code && !code.startsWith("0x") && !LEGACY_TEST_CODES.has(code)) validU++;
          } catch {}
        }

        let validC = 0;
        for (let i = 1; i <= totalC; i++) {
          try {
            const c = await contract.getCompany(i);
            const code = (c.companyCode || "").trim().toUpperCase();
            if (code && !code.startsWith("0x") && !LEGACY_TEST_CODES.has(code)) validC++;
          } catch {}
        }

        setCounters({
          totalUniversities: validU,
          totalStudents: Number(res.totalStudents),
          totalCredentials: Number(res.totalCredentials),
          totalCompanies: validC,
          totalVerifications: Number(res.totalVerifications),
        });
      } catch (e) {
        console.warn("Public RPC sync fallback:", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="space-y-16 pb-12 transition-colors duration-500">
      {/* Hero Section */}
      <section className="pt-8 sm:pt-16 max-w-2xl mx-auto text-center space-y-5">
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-50 leading-tight">
          Verify academic records before you hire
        </h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          Decentralised document verification for hiring. Universities issue records, students share them, and recruiters check them against the blockchain.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/login" className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors">
            Sign in
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/verify" className="text-sm font-medium px-5 py-2.5 rounded-lg border border-slate-700 text-slate-200 hover:border-brand-500 transition-colors">
            Verify a credential
          </Link>
        </div>
      </section>

      {/* Live Blockchain Statistics Strip */}
      <section className="max-w-4xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-px rounded-xl overflow-hidden border border-slate-800 bg-slate-800">
          {[
            { label: "Universities", value: counters.totalUniversities },
            { label: "Students", value: counters.totalStudents },
            { label: "Credentials", value: counters.totalCredentials },
            { label: "Companies", value: counters.totalCompanies },
            { label: "Verifications", value: counters.totalVerifications },
          ].map((stat) => (
            <div key={stat.label} className="bg-slate-950 last:col-span-2 sm:last:col-span-1 p-5 text-center">
              <div className="text-2xl font-semibold tabular-nums text-slate-50">{isLoading ? "–" : stat.value}</div>
              <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Core System Features Grid */}
      <section className="space-y-6 pt-4">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-50 transition-colors">
            System Capabilities
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm transition-colors">
            Engineered specifically to solve credential fraud for IT campus hiring and corporate recruitment
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            {
              title: "SHA-256 Tamper Audit",
              desc: "Compares applicant PDF hashes with 32-byte blockchain fingerprint. Flags altered marksheets immediately.",
              icon: Cpu,
            },
            {
              title: "Decentralized IPFS",
              desc: "Marksheet documents are pinned to Pinata IPFS; only cryptographic CIDs and hashes are anchored on-chain.",
              icon: Database,
            },
            {
              title: "Two-Tier Verification",
              desc: "Supports quick candidate record screening (Mode 1) and deep document authenticity validation (Mode 2).",
              icon: Shield,
            },
            {
              title: "QR Code Sharing",
              desc: "Students can display and share scannable QR codes for one-click verification on resumes or LinkedIn.",
              icon: QrCode,
            },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="glass-panel-interactive rounded-2xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-100 text-base">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
