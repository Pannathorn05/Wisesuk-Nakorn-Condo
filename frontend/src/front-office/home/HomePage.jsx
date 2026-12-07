import { useBranches } from "../shared/hooks/useBranches";
import { HeroSection } from "./components/HeroSection";
import { FacilitiesStrip } from "./components/FacilitiesStrip";
import { BranchesSection } from "./components/BranchesSection";
import { StayTypeSection } from "./components/StayTypeSection";
import { CtaSection } from "./components/CtaSection";

export function HomePage() {
  // ดึงครั้งเดียว ใช้ร่วมกันทั้ง section "สาขาของเรา" และ "ประเภทห้องพัก" (FE-04, FE-05)
  const { activeBranches, loading, error, refetch } = useBranches();

  return (
    <>
      <HeroSection />
      <FacilitiesStrip />
      <BranchesSection activeBranches={activeBranches} loading={loading} error={error} refetch={refetch} />
      <StayTypeSection activeBranches={activeBranches} loading={loading} error={error} refetch={refetch} />
      <CtaSection />
    </>
  );
}
