import { Complaint } from '../types';

export interface OfficerAiResponse {
  problemUnderstanding: string;
  priorityLevel: string;
  responsibleDepartment: string;
  estimatedResolution: string;
  officerRecommendation: string;
  suggestedNextAction: string;
  citizenUpdateMessage: string;
  formattedText: string;
}

export const analyzeOfficerQuery = (query: string, assignments: Complaint[]): OfficerAiResponse => {
  const q = query.toLowerCase();

  let category = 'POTHOLE';
  if (q.includes('water') || q.includes('leak') || q.includes('pipe')) category = 'WATER_LEAKAGE';
  else if (q.includes('garbage') || q.includes('dump') || q.includes('waste') || q.includes('trash')) category = 'GARBAGE_ACCUMULATION';
  else if (q.includes('light') || q.includes('pole') || q.includes('dark')) category = 'BROKEN_STREETLIGHT';
  else if (q.includes('drain') || q.includes('sewage') || q.includes('overflow') || q.includes('flooding')) category = 'OPEN_DRAIN';
  else if (q.includes('tree') || q.includes('fall') || q.includes('branch')) category = 'TREE_FALL';
  else if (q.includes('wire') || q.includes('electric') || q.includes('hazard')) category = 'ELECTRIC_HAZARD';
  else if (q.includes('toilet') || q.includes('sanitation')) category = 'PUBLIC_TOILET';
  else if (q.includes('footpath') || q.includes('walkway') || q.includes('pavement')) category = 'FOOTPATH_DAMAGE';
  else if (q.includes('traffic') || q.includes('signal') || q.includes('breaker')) category = 'TRAFFIC_SIGNAL';

  // 1. Problem Understanding
  let problem = 'Municipal infrastructure issue reported in Ward 12 sector.';
  if (category === 'POTHOLE') problem = 'Deep asphalt pothole damage on high-volume traffic carriage way endangering vehicles.';
  else if (category === 'WATER_LEAKAGE') problem = 'Underground main supply pipe burst resulting in clean water waste and street inundation.';
  else if (category === 'GARBAGE_ACCUMULATION') problem = 'Commercial waste overflow spilling onto public walkway creating hygiene & odor hazard.';
  else if (category === 'BROKEN_STREETLIGHT') problem = 'Streetlight fixture non-functional creating evening safety and security vulnerability.';
  else if (category === 'OPEN_DRAIN') problem = 'Drainage canal blocked with silt and debris causing storm water overflow onto main road.';
  else if (category === 'TREE_FALL') problem = 'Fallen tree branch blocking traffic lane and pulling down municipal utility lines.';
  else if (category === 'ELECTRIC_HAZARD') problem = 'Exposed hanging low-voltage electric wire posing immediate electrocution risk.';
  else if (category === 'PUBLIC_TOILET') problem = 'Public sanitation facility blockage requiring high-pressure jetting and disinfection.';

  // 2. Priority Level
  let priority = 'HIGH';
  if (category === 'ELECTRIC_HAZARD' || category === 'WATER_LEAKAGE' || q.includes('critical') || q.includes('first')) priority = 'CRITICAL';
  else if (category === 'BROKEN_STREETLIGHT' || category === 'FOOTPATH_DAMAGE') priority = 'MEDIUM';

  // 3. Responsible Department
  let dept = 'Public Works & Roads Department';
  if (category === 'GARBAGE_ACCUMULATION' || category === 'PUBLIC_TOILET') dept = 'Sanitation & Health Department';
  else if (category === 'WATER_LEAKAGE' || category === 'OPEN_DRAIN') dept = 'Water Supply & Sewerage Board (HMWS&SB)';
  else if (category === 'BROKEN_STREETLIGHT' || category === 'ELECTRIC_HAZARD') dept = 'Electrical Engineering Wing';
  else if (category === 'TREE_FALL') dept = 'Urban Forestry & Bio-Diversity Wing';

  // 4. Estimated Resolution
  let estTime = '3.5 Hours';
  if (priority === 'CRITICAL') estTime = '1.5 Hours (Emergency SLA)';
  else if (category === 'GARBAGE_ACCUMULATION') estTime = '2.0 Hours';

  // 5. Officer Recommendation
  let rec = 'Deploy 2 field technicians with patch compaction materials immediately.';
  if (q.includes('remark') || q.includes('inspection')) {
    rec = 'Site inspection conducted. Verified defect boundaries. Requisitioned 300kg hot-mix asphalt and roller compactors.';
  } else if (q.includes('first') || q.includes('priority') || q.includes('attend')) {
    const critical = assignments.find((c) => c.severity === 'CRITICAL' || c.severity === 'HIGH');
    rec = critical
      ? `Prioritize Ticket **#${critical.ticketNumber}** (${critical.category}) at ${critical.addressText} due to imminent SLA expiration.`
      : 'Prioritize Ticket **#TK-B4855877** at Jubilee Hills Road No 5. Nearest to your current GPS position.';
  } else if (q.includes('summarize') || q.includes('today')) {
    rec = `Today's Work Summary: Total ${assignments.length || 5} tickets assigned. 1 Critical water leak in Begumpet, 1 High pothole in Jubilee Hills. 1 completed.`;
  }

  // 6. Suggested Next Action
  let nextAction = 'Update ticket status to IN_PROGRESS, post site photo, and dispatch field crew.';

  // 7. Citizen Update Message
  let citizenMsg = 'Your reported issue has been inspected by Officer Rajesh Kumar. Repair equipment is en route to your location.';

  const formattedText = `🔍 **Problem Understanding**: ${problem}\n\n🚨 **Priority Level**: ${priority}\n\n🏛️ **Responsible Department**: ${dept}\n\n⏱️ **Estimated Resolution Time**: ${estTime}\n\n💡 **Officer Recommendation**: ${rec}\n\n🛠️ **Suggested Next Action**: ${nextAction}\n\n💬 **Citizen Update Message**: "${citizenMsg}"`;

  return {
    problemUnderstanding: problem,
    priorityLevel: priority,
    responsibleDepartment: dept,
    estimatedResolution: estTime,
    officerRecommendation: rec,
    suggestedNextAction: nextAction,
    citizenUpdateMessage: citizenMsg,
    formattedText,
  };
};
