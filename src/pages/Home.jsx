import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/project/Navbar";
import Hero from "@/components/project/Hero";
import Intro from "@/components/project/Intro";
import Section1Community from "@/components/project/Section1Community";
import Section2Rights from "@/components/project/Section2Rights";
import Section3Law from "@/components/project/Section3Law";
import Section4Institutions from "@/components/project/Section4Institutions";
import Conclusion from "@/components/project/Conclusion";
import ReferencesFooter from "@/components/project/ReferencesFooter";
import Presentation from "@/components/project/Presentation";

export default function Home() {
  const [presenting, setPresenting] = useState(false);

  return (
    <div dir="rtl" className="min-h-screen bg-[#FBF6EE] overflow-x-hidden">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
        <Navbar onPresent={() => setPresenting(true)} />
        <main>
          <Hero />
          <Intro />
          <Section1Community />
          <Section2Rights />
          <Section3Law />
          <Section4Institutions />
          <Conclusion />
          <ReferencesFooter />
        </main>
      </motion.div>

      <AnimatePresence>
        {presenting && <Presentation key="presentation" onClose={() => setPresenting(false)} />}
      </AnimatePresence>
    </div>
  );
}