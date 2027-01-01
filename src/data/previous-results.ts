export type PreviousResultNote = "score" | "home-walkover" | "away-walkover" | "cancelled";

export type PreviousResult = {
  id: string;
  division: string;
  date: string;
  displayDate: string;
  time: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
  note: PreviousResultNote;
  stage?: "final";
  hasVideo?: boolean;
  mvp?: string;
};

export function mvpNote(result: PreviousResult) {
  return result.mvp ? `MVP ${result.mvp}` : undefined;
}

export const previousResults: PreviousResult[] = [
  { id: "u12-silver-playoff-20261218-foxes-360", division: "U12/13s Silver Playoff", date: "2026-12-18", displayDate: "18 Dec 2026", time: "", home: "Futsal Foxes", away: "Futsal 360 U12s", homeScore: 0, awayScore: 2, note: "score" },
  { id: "u12-silver-playoff-20261218-bristol-foxes", division: "U12/13s Silver Playoff", date: "2026-12-18", displayDate: "18 Dec 2026", time: "", home: "Bristol Futsal", away: "Futsal Foxes", homeScore: 0, awayScore: 2, note: "score" },
  { id: "u12-silver-playoff-20261218-360-valley", division: "U12/13s Silver Playoff", date: "2026-12-18", displayDate: "18 Dec 2026", time: "", home: "Futsal 360", away: "Valley Futsal", homeScore: 1, awayScore: 3, note: "score" },
  { id: "u12-silver-playoff-20261218-360-bristol", division: "U12/13s Silver Playoff", date: "2026-12-18", displayDate: "18 Dec 2026", time: "", home: "Futsal 360", away: "Bristol Futsal", homeScore: 2, awayScore: 0, note: "score" },
  { id: "u12-silver-playoff-20261218-valley-foxes", division: "U12/13s Silver Playoff", date: "2026-12-18", displayDate: "18 Dec 2026", time: "", home: "Valley Futsal U12s", away: "Futsal Foxes", homeScore: 4, awayScore: 4, note: "score" },
  { id: "u15-playoff-final-20261211", division: "U15/16s Playoff", date: "2026-12-11", displayDate: "11 Dec 2026", time: "", home: "Futsal 360 U15s", away: "Yate Futsal U16", homeScore: 11, awayScore: 9, note: "score", stage: "final", mvp: "Toby" },
  { id: "u10-playoff-final-20261204", division: "U10s Playoff", date: "2026-12-04", displayDate: "4 Dec 2026", time: "", home: "Bristol Manor Farm", away: "Develop FC", homeScore: 4, awayScore: 2, note: "score", stage: "final", hasVideo: true },
  { id: "45782333", division: "U12s", date: "2026-12-04", displayDate: "4 Dec 2026", time: "18:00", home: "Bristol Futsal u12s", away: "Futsal 360 u11s", homeScore: 11, awayScore: 19, note: "score", stage: "final", hasVideo: true },
  { id: "44815527", division: "Under 9/10s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:00", home: "Bristol Futsal u10s", away: "Manor Farm u9", homeScore: 3, awayScore: 1, note: "score", },
  { id: "44815523", division: "Under 9/10s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:00", home: "Futsal 360 u9 Black", away: "Bristol Futsal u10s", homeScore: 1, awayScore: 4, note: "score", },
  { id: "44815526", division: "Under 9/10s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:00", home: "Futsal 360 u9 Black", away: "Bristol Futsal u10s", homeScore: 2, awayScore: 3, note: "score", },
  { id: "44815524", division: "Under 9/10s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:00", home: "Manor Farm u9", away: "Bristol Futsal u10s", homeScore: 2, awayScore: 7, note: "score", },
  { id: "44815525", division: "Under 9/10s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:00", home: "Manor Farm u9", away: "Futsal 360 u9 Black", homeScore: 3, awayScore: 3, note: "score", },
  { id: "44815528", division: "Under 9/10s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:00", home: "Manor Farm u9", away: "Futsal 360 u9 Black", homeScore: 4, awayScore: 2, note: "score", },
  { id: "44887699", division: "Under 9/10s", date: "2026-09-18", displayDate: "18 Sep 2026", time: "18:10", home: "Bristol manor farm u10s Girls", away: "Futsal 360 u9 Purple", homeScore: 2, awayScore: 0, note: "score", },
  { id: "44887700", division: "Under 9/10s", date: "2026-09-18", displayDate: "18 Sep 2026", time: "18:10", home: "Bristol manor farm u10s Girls", away: "Manor Farm u9", homeScore: 0, awayScore: 5, note: "score", },
  { id: "44887701", division: "Under 9/10s", date: "2026-09-18", displayDate: "18 Sep 2026", time: "18:10", home: "Futsal 360 u9 Purple", away: "Bristol manor farm u10s Girls", homeScore: 0, awayScore: 1, note: "score", },
  { id: "44887702", division: "Under 9/10s", date: "2026-09-18", displayDate: "18 Sep 2026", time: "18:10", home: "Futsal 360 u9 Purple", away: "Manor Farm u9", homeScore: 5, awayScore: 2, note: "score", },
  { id: "44887703", division: "Under 9/10s", date: "2026-09-18", displayDate: "18 Sep 2026", time: "18:10", home: "Manor Farm u9", away: "Bristol manor farm u10s Girls", homeScore: 2, awayScore: 1, note: "score", },
  { id: "44887704", division: "Under 9/10s", date: "2026-09-18", displayDate: "18 Sep 2026", time: "18:10", home: "Manor Farm u9", away: "Futsal 360 u9 Purple", homeScore: 5, awayScore: 0, note: "score", },
  { id: "44888212", division: "Under 9/10s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "18:00", home: "Bristol Futsal u10s", away: "Bristol manor farm u10s", homeScore: 0, awayScore: 5, note: "score", },
  { id: "44888215", division: "Under 9/10s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "18:00", home: "Bristol Futsal u10s", away: "Bristol manor farm u10s", homeScore: 0, awayScore: 5, note: "score", },
  { id: "44888210", division: "Under 9/10s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "18:00", home: "Futsal 360 u9 Purple", away: "Bristol manor farm u10s", homeScore: 1, awayScore: 3, note: "score", },
  { id: "44888211", division: "Under 9/10s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "18:00", home: "Futsal 360 u9 Purple", away: "Bristol Futsal u10s", homeScore: 3, awayScore: 3, note: "score", },
  { id: "44888213", division: "Under 9/10s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "18:00", home: "Futsal 360 u9 Purple", away: "Bristol manor farm u10s", homeScore: 2, awayScore: 3, note: "score", },
  { id: "44888214", division: "Under 9/10s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "18:00", home: "Futsal 360 u9 Purple", away: "Bristol Futsal u10s", homeScore: 4, awayScore: 2, note: "score", },
  { id: "44888240", division: "Under 9/10s", date: "2026-10-09", displayDate: "9 Oct 2026", time: "18:00", home: "Bristol manor farm u10s Girls", away: "Bristol manor farm u10s", homeScore: 3, awayScore: 6, note: "score", },
  { id: "44888243", division: "Under 9/10s", date: "2026-10-09", displayDate: "9 Oct 2026", time: "18:00", home: "Bristol manor farm u10s Girls", away: "Bristol manor farm u10s", homeScore: 2, awayScore: 4, note: "score", },
  { id: "44819978", division: "Under 11 Gold", date: "2026-09-11", displayDate: "11 Sep 2026", time: "18:00", home: "Bristol Manor Farm u10s A", away: "Develop u10s", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "44819979", division: "Under 11 Gold", date: "2026-09-11", displayDate: "11 Sep 2026", time: "18:00", home: "Bristol Manor Farm u10s A", away: "Downend u10s", homeScore: 6, awayScore: 6, note: "score", },
  { id: "44819980", division: "Under 11 Gold", date: "2026-09-11", displayDate: "11 Sep 2026", time: "18:00", home: "Develop u10s", away: "Bristol Manor Farm u10s A", homeScore: null, awayScore: null, note: "away-walkover", },
  { id: "44819981", division: "Under 11 Gold", date: "2026-09-11", displayDate: "11 Sep 2026", time: "18:00", home: "Develop u10s", away: "Downend u10s", homeScore: null, awayScore: null, note: "away-walkover", },
  { id: "44819982", division: "Under 11 Gold", date: "2026-09-11", displayDate: "11 Sep 2026", time: "18:00", home: "Downend u10s", away: "Bristol Manor Farm u10s A", homeScore: 3, awayScore: 2, note: "score", },
  { id: "44819983", division: "Under 11 Gold", date: "2026-09-11", displayDate: "11 Sep 2026", time: "18:00", home: "Downend u10s", away: "Develop u10s", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "44887714", division: "Under 11 Gold", date: "2026-09-25", displayDate: "25 Sep 2026", time: "18:00", home: "Bristol futsal u10", away: "Downend u10s", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "44887715", division: "Under 11 Gold", date: "2026-09-25", displayDate: "25 Sep 2026", time: "18:00", home: "Bristol futsal u10", away: "Cheltenham Spa U11s Girls", homeScore: 2, awayScore: 8, note: "score", },
  { id: "44887710", division: "Under 11 Gold", date: "2026-09-25", displayDate: "25 Sep 2026", time: "18:00", home: "Downend u10s", away: "Cheltenham Spa U11s Girls", homeScore: null, awayScore: null, note: "away-walkover", },
  { id: "44887713", division: "Under 11 Gold", date: "2026-09-25", displayDate: "25 Sep 2026", time: "18:00", home: "Cheltenham Spa U11s Girls", away: "Bristol futsal u10", homeScore: 9, awayScore: 3, note: "score", },
  { id: "44888279", division: "Under 11 Gold", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:10", home: "Bristol Manor Farm u10s A", away: "Cheltenham Spa U11s Girls", homeScore: 4, awayScore: 2, note: "score", },
  { id: "44888281", division: "Under 11 Gold", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:10", home: "Bristol Manor Farm u10s A", away: "Develop u10s", homeScore: 2, awayScore: 2, note: "score", },
  { id: "44888284", division: "Under 11 Gold", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:10", home: "Bristol Manor Farm u10s A", away: "Develop u10s", homeScore: 4, awayScore: 1, note: "score", },
  { id: "44888282", division: "Under 11 Gold", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:10", home: "Develop u10s", away: "Cheltenham Spa U11s Girls", homeScore: 1, awayScore: 0, note: "score", },
  { id: "44888280", division: "Under 11 Gold", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:10", home: "Cheltenham Spa U11s Girls", away: "Bristol Manor Farm u10s A", homeScore: 0, awayScore: 4, note: "score", },
  { id: "44888283", division: "Under 11 Gold", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:10", home: "Cheltenham Spa U11s Girls", away: "Develop u10s", homeScore: 1, awayScore: 4, note: "score", },
  { id: "45376597", division: "Under 11 Gold", date: "2026-11-06", displayDate: "6 Nov 2026", time: "18:00", home: "Develop u10s", away: "Cheltenham Spa U11s Girls", homeScore: 9, awayScore: 1, note: "score", },
  { id: "45376600", division: "Under 11 Gold", date: "2026-11-06", displayDate: "6 Nov 2026", time: "18:00", home: "Develop u10s", away: "Downend u10s", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "45376599", division: "Under 11 Gold", date: "2026-11-06", displayDate: "6 Nov 2026", time: "18:00", home: "Downend u10s", away: "Cheltenham Spa U11s Girls", homeScore: null, awayScore: null, note: "away-walkover", },
  { id: "45376596", division: "Under 11 Gold", date: "2026-11-06", displayDate: "6 Nov 2026", time: "18:00", home: "Cheltenham Spa U11s Girls", away: "Develop u10s", homeScore: 3, awayScore: 5, note: "score", },
  { id: "45376743", division: "Under 11 Gold", date: "2026-11-20", displayDate: "20 Nov 2026", time: "18:00", home: "Bristol futsal u10", away: "Bristol Manor Farm u10s A", homeScore: 4, awayScore: 4, note: "score", },
  { id: "45376744", division: "Under 11 Gold", date: "2026-11-20", displayDate: "20 Nov 2026", time: "18:00", home: "Bristol futsal u10", away: "Bristol Manor Farm u10s A", homeScore: 1, awayScore: 2, note: "score", },
  { id: "45376747", division: "Under 11 Gold", date: "2026-11-20", displayDate: "20 Nov 2026", time: "18:00", home: "Bristol Manor Farm u10s A", away: "Downend u10s", homeScore: 1, awayScore: 0, note: "score", },
  { id: "45376745", division: "Under 11 Gold", date: "2026-11-20", displayDate: "20 Nov 2026", time: "18:00", home: "Downend u10s", away: "Bristol futsal u10", homeScore: 1, awayScore: 2, note: "score", },
  { id: "45376746", division: "Under 11 Gold", date: "2026-11-20", displayDate: "20 Nov 2026", time: "18:00", home: "Downend u10s", away: "Bristol futsal u10", homeScore: 1, awayScore: 1, note: "score", },
  { id: "45376748", division: "Under 11 Gold", date: "2026-11-20", displayDate: "20 Nov 2026", time: "18:00", home: "Downend u10s", away: "Bristol Manor Farm u10s A", homeScore: 0, awayScore: 1, note: "score", },
  { id: "44815515", division: "Under 11 Green", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:15", home: "Cheltenham Town Girls U12", away: "Kings Weston U11s", homeScore: 1, awayScore: 3, note: "score", },
  { id: "44815518", division: "Under 11 Green", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:15", home: "Cheltenham Town Girls U12", away: "Kings Weston U11s", homeScore: 0, awayScore: 4, note: "score", },
  { id: "44815517", division: "Under 11 Green", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:15", home: "Futsal360 Winterbourne", away: "Cheltenham Town Girls U12", homeScore: 2, awayScore: 0, note: "score", },
  { id: "44815520", division: "Under 11 Green", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:15", home: "Futsal360 Winterbourne", away: "Cheltenham Town Girls U12", homeScore: 3, awayScore: 0, note: "score", },
  { id: "44815516", division: "Under 11 Green", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:15", home: "Kings Weston U11s", away: "Futsal360 Winterbourne", homeScore: 5, awayScore: 0, note: "score", },
  { id: "44815519", division: "Under 11 Green", date: "2026-09-04", displayDate: "4 Sep 2026", time: "18:15", home: "Kings Weston U11s", away: "Futsal360 Winterbourne", homeScore: 4, awayScore: 0, note: "score", },
  { id: "44839006", division: "Under 11 Green", date: "2026-09-18", displayDate: "18 Sep 2026", time: "18:00", home: "Bristol Manor Farm u11s", away: "F360 u11", homeScore: 3, awayScore: 9, note: "score", },
  { id: "44839008", division: "Under 11 Green", date: "2026-09-18", displayDate: "18 Sep 2026", time: "18:00", home: "F360 u11", away: "Bristol Manor Farm u11s", homeScore: 13, awayScore: 10, note: "score", },
  { id: "44888322", division: "Under 11 Green", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:00", home: "Cheltenham Town Girls U12", away: "Clevedon United u11s", homeScore: null, awayScore: null, note: "away-walkover", },
  { id: "44888317", division: "Under 11 Green", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:00", home: "Clevedon United u11s", away: "Futsal360 Winterbourne", homeScore: 8, awayScore: 1, note: "score", },
  { id: "44888320", division: "Under 11 Green", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:00", home: "Clevedon United u11s", away: "Futsal360 Winterbourne", homeScore: 11, awayScore: 2, note: "score", },
  { id: "44888321", division: "Under 11 Green", date: "2026-10-16", displayDate: "16 Oct 2026", time: "18:00", home: "Futsal360 Winterbourne", away: "Cheltenham Town Girls U12", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "45748833", division: "Under 11 Green", date: "2026-11-20", displayDate: "20 Nov 2026", time: "00:00", home: "Futsal360 Winterbourne", away: "Kings Weston U11s", homeScore: 3, awayScore: 4, note: "score", },
  { id: "45376750", division: "Under 11 Green", date: "2026-11-20", displayDate: "20 Nov 2026", time: "19:30", home: "Bristol Manor Farm u11s", away: "Kings Weston U11s", homeScore: null, awayScore: null, note: "away-walkover", },
  { id: "45376749", division: "Under 11 Green", date: "2026-11-20", displayDate: "20 Nov 2026", time: "19:30", home: "Futsal360 Winterbourne", away: "Kings Weston U11s", homeScore: 6, awayScore: 1, note: "score", },
  { id: "45376751", division: "Under 11 Green", date: "2026-11-20", displayDate: "20 Nov 2026", time: "19:30", home: "Futsal360 Winterbourne", away: "Bristol Manor Farm u11s", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "45376989", division: "Under 11 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:15", home: "Cheltenham Town Girls U12", away: "Tidenham FC", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "45376991", division: "Under 11 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:15", home: "Cheltenham Town Girls U12", away: "F360 u11", homeScore: 2, awayScore: 2, note: "score", },
  { id: "45376992", division: "Under 11 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:15", home: "F360 u11", away: "Cheltenham Town Girls U12", homeScore: 5, awayScore: 4, note: "score", },
  { id: "45376987", division: "Under 11 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:15", home: "Tidenham FC", away: "F360 u11", homeScore: null, awayScore: null, note: "away-walkover", },
  { id: "45376988", division: "Under 11 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:15", home: "Tidenham FC", away: "F360 u11", homeScore: null, awayScore: null, note: "cancelled", },
  { id: "45376990", division: "Under 11 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:15", home: "Tidenham FC", away: "Cheltenham Town Girls U12", homeScore: null, awayScore: null, note: "cancelled", },
  { id: "44819795", division: "Under 12s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "19:30", home: "Bristol Futsal u12s", away: "Futsal 360 u12s Blacks", homeScore: 7, awayScore: 2, note: "score", },
  { id: "44819796", division: "Under 12s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "19:30", home: "Bristol Futsal u12s", away: "Tidenham u12s", homeScore: 7, awayScore: 1, note: "score", },
  { id: "44819797", division: "Under 12s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "19:30", home: "Futsal 360 u12s Blacks", away: "Tidenham u12s", homeScore: 5, awayScore: 2, note: "score", },
  { id: "44888217", division: "Under 12s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "19:30", home: "Bristol Futsal u12s", away: "Tidenham u12s", homeScore: 5, awayScore: 1, note: "score", },
  { id: "44888216", division: "Under 12s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "19:30", home: "Futsal 360 u11s", away: "Bristol Futsal u12s", homeScore: 5, awayScore: 7, note: "score", },
  { id: "44888218", division: "Under 12s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "19:30", home: "Tidenham u12s", away: "Futsal 360 u11s", homeScore: 3, awayScore: 13, note: "score", },
  { id: "45682617", division: "Under 12s", date: "2026-11-13", displayDate: "13 Nov 2026", time: "19:00", home: "Bristol Futsal u12s", away: "Futsal 360 u11s", homeScore: 4, awayScore: 5, note: "score", },
  { id: "45376620", division: "Under 12s", date: "2026-11-13", displayDate: "13 Nov 2026", time: "19:30", home: "Bristol Futsal u12s", away: "Futsal 360 u11s", homeScore: 7, awayScore: 4, note: "score", },
  { id: "44819984", division: "Under 12/13s Gold", date: "2026-09-11", displayDate: "11 Sep 2026", time: "18:10", home: "FUTSAL FOXES", away: "BROMLEY HEATH U12s", homeScore: 3, awayScore: 5, note: "score", },
  { id: "44819985", division: "Under 12/13s Gold", date: "2026-09-11", displayDate: "11 Sep 2026", time: "18:10", home: "FUTSAL FOXES", away: "Futsal Valley Wales u12", homeScore: 4, awayScore: 2, note: "score", },
  { id: "44819986", division: "Under 12/13s Gold", date: "2026-09-11", displayDate: "11 Sep 2026", time: "18:10", home: "Futsal Valley Wales u12", away: "BROMLEY HEATH U12s", homeScore: 6, awayScore: 2, note: "score", },
  { id: "45198430", division: "Under 12/13s Gold", date: "2026-09-18", displayDate: "18 Sep 2026", time: "00:00", home: "Futsal 360 12s", away: "Futsal 360 u13s Black", homeScore: 6, awayScore: 3, note: "score", },
  { id: "44887686", division: "Under 12/13s Gold", date: "2026-09-18", displayDate: "18 Sep 2026", time: "19:30", home: "Futsal 360 u13s Black", away: "Futsal 360 12s", homeScore: 7, awayScore: 3, note: "score", },
  { id: "44888269", division: "Under 12/13s Gold", date: "2026-10-09", displayDate: "9 Oct 2026", time: "19:30", home: "Bristol Manor Farm u12s", away: "Futsal Valley Wales u12", homeScore: 0, awayScore: 19, note: "score", },
  { id: "44888268", division: "Under 12/13s Gold", date: "2026-10-09", displayDate: "9 Oct 2026", time: "19:30", home: "Futsal 360 12s", away: "Bristol Manor Farm u12s", homeScore: 7, awayScore: 3, note: "score", },
  { id: "44888270", division: "Under 12/13s Gold", date: "2026-10-09", displayDate: "9 Oct 2026", time: "19:30", home: "Futsal Valley Wales u12", away: "Futsal 360 12s", homeScore: 4, awayScore: 2, note: "score", },
  { id: "45376603", division: "Under 12/13s Gold", date: "2026-11-06", displayDate: "6 Nov 2026", time: "19:30", home: "Bristol Manor Farm u12s", away: "BROMLEY HEATH U12s", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "45376605", division: "Under 12/13s Gold", date: "2026-11-06", displayDate: "6 Nov 2026", time: "19:30", home: "Bristol Manor Farm u12s", away: "FUTSAL FOXES", homeScore: 1, awayScore: 12, note: "score", },
  { id: "45376604", division: "Under 12/13s Gold", date: "2026-11-06", displayDate: "6 Nov 2026", time: "19:30", home: "FUTSAL FOXES", away: "BROMLEY HEATH U12s", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "45376606", division: "Under 12/13s Gold", date: "2026-11-13", displayDate: "13 Nov 2026", time: "18:15", home: "Futsal 360 12s", away: "Futsal Valley Wales u12", homeScore: 2, awayScore: 6, note: "score", },
  { id: "45682618", division: "Under 12/13s Gold", date: "2026-11-13", displayDate: "13 Nov 2026", time: "19:00", home: "Futsal Valley Wales u12", away: "Futsal 360 12s", homeScore: 9, awayScore: 4, note: "score", },
  { id: "45377095", division: "Under 12/13s Gold", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:00", home: "Bristol futsal u12", away: "Futsal Valley Wales u12", homeScore: 2, awayScore: 4, note: "score", },
  { id: "45377096", division: "Under 12/13s Gold", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:00", home: "Bristol futsal u12", away: "Futsal Valley Wales u12", homeScore: 6, awayScore: 3, note: "score", },
  { id: "45377097", division: "Under 12/13s Gold", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:00", home: "Bristol futsal u12", away: "Bristol Manor Farm u12s", homeScore: null, awayScore: null, note: "cancelled", },
  { id: "45377093", division: "Under 12/13s Gold", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:00", home: "Bristol Manor Farm u12s", away: "Futsal Valley Wales u12", homeScore: null, awayScore: null, note: "cancelled", },
  { id: "45377094", division: "Under 12/13s Gold", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:00", home: "Bristol Manor Farm u12s", away: "Futsal Valley Wales u12", homeScore: null, awayScore: null, note: "away-walkover", },
  { id: "45377098", division: "Under 12/13s Gold", date: "2026-11-27", displayDate: "27 Nov 2026", time: "18:00", home: "Bristol Manor Farm u12s", away: "Bristol futsal u12", homeScore: null, awayScore: null, note: "away-walkover", },
  { id: "44819987", division: "Under 13 Green", date: "2026-09-11", displayDate: "11 Sep 2026", time: "19:30", home: "BOCO u13s", away: "Futsal 360 u13s Purple", homeScore: 5, awayScore: 12, note: "score", },
  { id: "44819988", division: "Under 13 Green", date: "2026-09-11", displayDate: "11 Sep 2026", time: "19:30", home: "BOCO u13s", away: "Futsal Valley Wales u13", homeScore: 0, awayScore: 3, note: "score", },
  { id: "44819989", division: "Under 13 Green", date: "2026-09-11", displayDate: "11 Sep 2026", time: "19:30", home: "Futsal Valley Wales u13", away: "Futsal 360 u13s Purple", homeScore: 4, awayScore: 5, note: "score", },
  { id: "45265871", division: "Under 13 Green", date: "2026-09-25", displayDate: "25 Sep 2026", time: "00:00", home: "BRISTOL GLOBETROTTERS", away: "Futsal 360 u13s Purple", homeScore: 2, awayScore: 10, note: "score", },
  { id: "44887730", division: "Under 13 Green", date: "2026-09-25", displayDate: "25 Sep 2026", time: "19:30", home: "Futsal 360 u13s Purple", away: "BRISTOL GLOBETROTTERS", homeScore: 10, awayScore: 8, note: "score", },
  { id: "44888312", division: "Under 13 Green", date: "2026-10-16", displayDate: "16 Oct 2026", time: "19:30", home: "BOCO u13s", away: "Futsal Valley Wales u13", homeScore: 1, awayScore: 3, note: "score", },
  { id: "44888311", division: "Under 13 Green", date: "2026-10-16", displayDate: "16 Oct 2026", time: "19:30", home: "BRISTOL GLOBETROTTERS", away: "BOCO u13s", homeScore: 5, awayScore: 2, note: "score", },
  { id: "44888313", division: "Under 13 Green", date: "2026-10-16", displayDate: "16 Oct 2026", time: "19:30", home: "Futsal Valley Wales u13", away: "BRISTOL GLOBETROTTERS", homeScore: 1, awayScore: 5, note: "score", },
  { id: "45376610", division: "Under 13 Green", date: "2026-11-13", displayDate: "13 Nov 2026", time: "19:40", home: "Futsal 360 u13s Purple", away: "Futsal Valley Wales u13", homeScore: 11, awayScore: 1, note: "score", },
  { id: "45376611", division: "Under 13 Green", date: "2026-11-13", displayDate: "13 Nov 2026", time: "19:40", home: "Futsal 360 u13s Purple", away: "Futsal Valley Wales u13", homeScore: 9, awayScore: 5, note: "score", },
  { id: "45779092", division: "Under 13 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "00:00", home: "BRISTOL GLOBETROTTERS", away: "Futsal Valley Wales u13", homeScore: 5, awayScore: 4, note: "score", },
  { id: "45377137", division: "Under 13 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "19:30", home: "BOCO u13s", away: "BRISTOL GLOBETROTTERS", homeScore: null, awayScore: null, note: "cancelled", },
  { id: "45377139", division: "Under 13 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "19:30", home: "BRISTOL GLOBETROTTERS", away: "Futsal Valley Wales u13", homeScore: 5, awayScore: 5, note: "score", },
  { id: "45377138", division: "Under 13 Green", date: "2026-11-27", displayDate: "27 Nov 2026", time: "19:30", home: "Futsal Valley Wales u13", away: "BOCO u13s", homeScore: null, awayScore: null, note: "cancelled", },
  { id: "45685685", division: "Girls U12/13", date: "2026-11-06", displayDate: "6 Nov 2026", time: "19:30", home: "Develop", away: "North Somerset", homeScore: 6, awayScore: 2, note: "score", },
  { id: "45685686", division: "Girls U12/13", date: "2026-11-06", displayDate: "6 Nov 2026", time: "19:30", home: "North Somerset", away: "Develop", homeScore: 1, awayScore: 5, note: "score", },
  { id: "45685689", division: "Girls U12/13", date: "2026-11-20", displayDate: "20 Nov 2026", time: "19:30", home: "Chippenham Town", away: "Calne", homeScore: 6, awayScore: 5, note: "score", },
  { id: "45685688", division: "Girls U12/13", date: "2026-11-20", displayDate: "20 Nov 2026", time: "19:30", home: "Futsal360", away: "Chippenham Town", homeScore: 7, awayScore: 3, note: "score", },
  { id: "45685690", division: "Girls U12/13", date: "2026-11-20", displayDate: "20 Nov 2026", time: "19:30", home: "Futsal360", away: "Calne", homeScore: 3, awayScore: 2, note: "score", },
  { id: "45026688", division: "U15/16s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "00:00", home: "LONGWELL Green u15", away: "Yate Futsal", homeScore: 2, awayScore: 3, note: "score", },
  { id: "44815521", division: "U15/16s", date: "2026-09-04", displayDate: "4 Sep 2026", time: "19:35", home: "Yate Futsal", away: "LONGWELL Green u15", homeScore: 5, awayScore: 2, note: "score", },
  { id: "44836299", division: "U15/16s", date: "2026-09-18", displayDate: "18 Sep 2026", time: "19:30", home: "Mangotsfield U15s", away: "Futsal 360 u15 Blue", homeScore: 3, awayScore: 7, note: "score", },
  { id: "45153356", division: "U15/16s", date: "2026-09-18", displayDate: "18 Sep 2026", time: "20:00", home: "Futsal 360 u15 Purple", away: "Mangotsfield U15s", homeScore: 8, awayScore: 1, note: "score", },
  { id: "45176396", division: "U15/16s", date: "2026-09-18", displayDate: "18 Sep 2026", time: "20:00", home: "Futsal 360 u15 Purple", away: "Futsal 360 u15 Blue", homeScore: 4, awayScore: 4, note: "score", },
  { id: "44888196", division: "U15/16s", date: "2026-10-02", displayDate: "2 Oct 2026", time: "19:30", home: "Mangotsfield U15s", away: "Futsal 360 u15 Blue", homeScore: 1, awayScore: 10, note: "score", },
  { id: "45449512", division: "U15/16s", date: "2026-10-09", displayDate: "9 Oct 2026", time: "00:00", home: "LONGWELL Green u15", away: "Futsal 360 u15 Purple", homeScore: 1, awayScore: 1, note: "score", },
  { id: "44888223", division: "U15/16s", date: "2026-10-09", displayDate: "9 Oct 2026", time: "18:00", home: "Futsal 360 u15 Purple", away: "LONGWELL Green u15", homeScore: 4, awayScore: 3, note: "score", },
  { id: "45507532", division: "U15/16s", date: "2026-10-16", displayDate: "16 Oct 2026", time: "00:00", home: "Yate Futsal", away: "Futsal 360 u15 Purple", homeScore: 6, awayScore: 2, note: "score", },
  { id: "44888295", division: "U15/16s", date: "2026-10-16", displayDate: "16 Oct 2026", time: "19:30", home: "Futsal 360 u15 Purple", away: "Yate Futsal", homeScore: 2, awayScore: 5, note: "score", },
  { id: "45376587", division: "U15/16s", date: "2026-11-06", displayDate: "6 Nov 2026", time: "18:00", home: "Banwell u15", away: "Mangotsfield U15s", homeScore: null, awayScore: null, note: "home-walkover", },
  { id: "45779091", division: "U15/16s", date: "2026-11-27", displayDate: "27 Nov 2026", time: "00:00", home: "Yate Futsal", away: "Futsal 360 u15 Purple", homeScore: 4, awayScore: 4, note: "score", },
  { id: "45376994", division: "U15/16s", date: "2026-11-27", displayDate: "27 Nov 2026", time: "19:40", home: "Yate Futsal", away: "Futsal 360 u15 Purple", homeScore: 3, awayScore: 7, note: "score", },
];

function byNewest(a: PreviousResult, b: PreviousResult) {
  return b.date.localeCompare(a.date) || b.time.localeCompare(a.time) || b.id.localeCompare(a.id);
}

export function resultsForDivision(division: string) {
  return previousResults.filter((result) => result.division === division && result.note !== "cancelled").sort(byNewest);
}

export function latestPreviousResults(limit: number) {
  return previousResults.filter((result) => result.note !== "cancelled").sort(byNewest).slice(0, limit);
}
