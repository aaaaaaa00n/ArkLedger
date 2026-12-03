// Hard-coded demo scenarios for the Round 1 static mockup (no backend, no AI).

export const SCAM_SCENARIOS = [
  {
    id: "scam-1",
    channel: "SMS · Fake-KYC / Urgency",
    sender: "+88017XXXX412",
    bn: "জরুরি নোটিশ: আপনার bKash একাউন্ট KYC আপডেট না থাকায় ২৪ ঘন্টায় বন্ধ হবে। এখনই *247# ডায়াল করে PIN ও OTP দিন অথবা লিংকে যান: bkash-kyc-bd.info",
    en: "URGENT: Your bKash account lacks KYC and will suspend in 24h. Dial *247# and share PIN/OTP or visit bkash-kyc-bd.info immediately.",
    isScam: true,
    tactic: "urgency-fear + fake-KYC + spoofed-link/OTP",
    redFlags: [
      "২৪ ঘন্টায় বন্ধ (Artificial panic)",
      "PIN ও OTP দিন (Real MFS never asks)",
      "bkash-kyc-bd.info (Spoofed URL)",
    ],
    feedback:
      "MFS providers never ask for your PIN/OTP or suspend accounts via unofficial links. Verify only inside the official app or by calling 16247.",
  },
  {
    id: "scam-2",
    channel: "SMS · Freelancer / Job Deposit Bait",
    sender: "+88019XXXX884",
    bn: "অভিনন্দন! আপনার পার্ট-টাইম অনলাইন জব কনফার্ম হয়েছে। আজকের টাস্ক আনলক করতে ১,৫০০ টাকা ভেরিফিকেশন ফি পাঠান (১০ মিনিটে ৩,০০০ টাকা রিটার্ন)।",
    en: "Congrats! Your part-time remote job is confirmed. Send Tk 1,500 verification deposit now to unlock tasks (Tk 3,000 instant return in 10 min).",
    isScam: true,
    tactic: "prize-bait / job-scam + urgency-fear",
    redFlags: [
      "ভেরিফিকেশন ফি পাঠান (Upfront fee trap)",
      "১০ মিনিটে দ্বিগুণ রিটার্ন (Guaranteed profit bait)",
    ],
    feedback:
      "Legitimate employers never ask you to deposit money via MFS to unlock salary or tasks. This is the #1 youth scam vector in Bangladesh.",
  },
  {
    id: "scam-3",
    channel: "SMS · Official Fee Receipt",
    sender: "bKash",
    bn: "Cash Out Tk 2,000.00 to 018XXXX901 successful. Fee Tk 37.00. Balance Tk 4,163.00. TrxID 9K8L2M4P.",
    en: "Cash Out Tk 2,000.00 to 018XXXX901 successful. Fee Tk 37.00. Balance Tk 4,163.00. TrxID 9K8L2M4P.",
    isScam: false,
    tactic: "legitimate-receipt (No action requested)",
    redFlags: [
      "Verified sender header (bKash)",
      "Zero URLs, zero PIN/OTP requests, valid TrxID",
    ],
    feedback:
      "Safe receipt! Notice the Tk 37 cash-out fee—My Finance tracks cumulative silent fee drains like this without ever touching your inbox.",
  },
];
