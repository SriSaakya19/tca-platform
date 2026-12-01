export type Category = "International" | "Emerging" | "Legend";
export type RoleGroup = "Batter" | "Wicketkeeper" | "All-rounder" | "Bowler";

export type Player = {
  number: number;
  name: string;
  slug: string;
  filename: string;
  role: string;
  roleGroup: RoleGroup;
  category: Category;
};

export const players: Player[] = [
  // 01 - INTERNATIONAL (36)

  { number: 1, name: "Shubman Gill", slug: "shubman-gill", filename: "shubman-gill.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 2, name: "Virat Kohli", slug: "virat-kohli", filename: "virat-kohli.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 3, name: "Rohit Sharma", slug: "rohit-sharma", filename: "rohit-sharma.jpg", role: "Opening Batter", roleGroup: "Batter", category: "International" },
  { number: 4, name: "KL Rahul", slug: "kl-rahul", filename: "kl-rahul.jpg", role: "Batter / Wicketkeeper", roleGroup: "Wicketkeeper", category: "International" },
  { number: 5, name: "Shreyas Iyer", slug: "shreyas-iyer", filename: "shreyas-iyer.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 6, name: "Yashasvi Jaiswal", slug: "yashasvi-jaiswal", filename: "yashasvi-jaiswal.jpg", role: "Opening Batter", roleGroup: "Batter", category: "International" },
  { number: 7, name: "Ruturaj Gaikwad", slug: "ruturaj-gaikwad", filename: "ruturaj-gaikwad.jpg", role: "Opening Batter", roleGroup: "Batter", category: "International" },
  { number: 8, name: "Sai Sudharsan", slug: "sai-sudharsan", filename: "sai-sudharsan.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 9, name: "Devdutt Padikkal", slug: "devdutt-padikkal", filename: "devdutt-padikkal.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 10, name: "Tilak Varma", slug: "tilak-varma", filename: "tilak-varma.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 11, name: "Abhishek Sharma", slug: "abhishek-sharma", filename: "abhishek-sharma.jpg", role: "Opening Batter / Spin", roleGroup: "All-rounder", category: "International" },
  { number: 12, name: "Suryakumar Yadav", slug: "suryakumar-yadav", filename: "suryakumar-yadav.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 13, name: "Ishan Kishan", slug: "ishan-kishan", filename: "ishan-kishan.jpg", role: "Wicketkeeper-Batter", roleGroup: "Wicketkeeper", category: "International" },
  { number: 14, name: "Rishabh Pant", slug: "rishabh-pant", filename: "rishabh-pant.jpg", role: "Wicketkeeper-Batter", roleGroup: "Wicketkeeper", category: "International" },
  { number: 15, name: "Dhruv Jurel", slug: "dhruv-jurel", filename: "dhruv-jurel.jpg", role: "Wicketkeeper-Batter", roleGroup: "Wicketkeeper", category: "International" },
  { number: 16, name: "Sanju Samson", slug: "sanju-samson", filename: "sanju-samson.jpg", role: "Wicketkeeper-Batter", roleGroup: "Wicketkeeper", category: "International" },
  { number: 17, name: "Hardik Pandya", slug: "hardik-pandya", filename: "hardik-pandya.jpg", role: "Pace All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 18, name: "Nitish Kumar Reddy", slug: "nitish-kumar-reddy", filename: "nitish-kumar-reddy.jpg", role: "Pace All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 19, name: "Ravindra Jadeja", slug: "ravindra-jadeja", filename: "ravindra-jadeja.jpg", role: "Spin All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 20, name: "Axar Patel", slug: "axar-patel", filename: "axar-patel.jpg", role: "Spin All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 21, name: "Washington Sundar", slug: "washington-sundar", filename: "washington-sundar.jpg", role: "Spin All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 22, name: "Shivam Dube", slug: "shivam-dube", filename: "shivam-dube.jpg", role: "Batting All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 23, name: "Jasprit Bumrah", slug: "jasprit-bumrah", filename: "jasprit-bumrah.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 24, name: "Mohammed Siraj", slug: "mohammed-siraj", filename: "mohammed-siraj.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 25, name: "Mohammed Shami", slug: "mohammed-shami", filename: "mohammed-shami.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 26, name: "Bhuvneshwar Kumar", slug: "bhuvneshwar-kumar", filename: "bhuvneshwar-kumar.jpg", role: "Swing Bowler", roleGroup: "Bowler", category: "International" },
  { number: 27, name: "Arshdeep Singh", slug: "arshdeep-singh", filename: "arshdeep-singh.jpg", role: "Left-Arm Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 28, name: "Prasidh Krishna", slug: "prasidh-krishna", filename: "prasidh-krishna.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 29, name: "Akash Deep", slug: "akash-deep", filename: "akash-deep.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 30, name: "Anshul Kamboj", slug: "anshul-kamboj", filename: "anshul-kamboj.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 31, name: "Gurnoor Brar", slug: "gurnoor-brar", filename: "gurnoor-brar.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 32, name: "Mayank Yadav", slug: "mayank-yadav", filename: "mayank-yadav.jpg", role: "Express Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 33, name: "Kuldeep Yadav", slug: "kuldeep-yadav", filename: "kuldeep-yadav.jpg", role: "Left-Arm Wrist Spinner", roleGroup: "Bowler", category: "International" },
  { number: 34, name: "Ravi Bishnoi", slug: "ravi-bishnoi", filename: "ravi-bishnoi.jpg", role: "Leg-Spinner", roleGroup: "Bowler", category: "International" },
  { number: 35, name: "Varun Chakaravarthy", slug: "varun-chakaravarthy", filename: "varun-chakaravarthy.jpg", role: "Mystery Spinner", roleGroup: "Bowler", category: "International" },
  { number: 36, name: "Yuzvendra Chahal", slug: "yuzvendra-chahal", filename: "yuzvendra-chahal.jpg", role: "Leg-Spinner", roleGroup: "Bowler", category: "International" },

  // 02 - EMERGING (6)

  { number: 37, name: "Vaibhav Sooryavanshi", slug: "vaibhav-sooryavanshi", filename: "vaibhav-sooryavanshi.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Emerging" },
  { number: 38, name: "Rinku Singh", slug: "rinku-singh", filename: "rinku-singh.jpg", role: "Finisher / Middle-Order", roleGroup: "Batter", category: "Emerging" },
  { number: 39, name: "Rajat Patidar", slug: "rajat-patidar", filename: "rajat-patidar.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Emerging" },
  { number: 40, name: "Sarfaraz Khan", slug: "sarfaraz-khan", filename: "sarfaraz-khan.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Emerging" },
  { number: 41, name: "Riyan Parag", slug: "riyan-parag", filename: "riyan-parag.jpg", role: "Batting All-Rounder", roleGroup: "All-rounder", category: "Emerging" },
  { number: 42, name: "Harshit Rana", slug: "harshit-rana", filename: "harshit-rana.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "Emerging" },

  // 03 - LEGENDS (18)

  { number: 43, name: "MS Dhoni", slug: "ms-dhoni", filename: "ms-dhoni.jpg", role: "Wicketkeeper-Batter / Captain", roleGroup: "Wicketkeeper", category: "Legend" },
  { number: 44, name: "Sachin Tendulkar", slug: "sachin-tendulkar", filename: "sachin-tendulkar.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 45, name: "Yuvraj Singh", slug: "yuvraj-singh", filename: "yuvraj-singh.jpg", role: "All-Rounder", roleGroup: "All-rounder", category: "Legend" },
  { number: 46, name: "Rahul Dravid", slug: "rahul-dravid", filename: "rahul-dravid.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 47, name: "Sourav Ganguly", slug: "sourav-ganguly", filename: "sourav-ganguly.jpg", role: "Opening Batter / Captain", roleGroup: "Batter", category: "Legend" },
  { number: 48, name: "Virender Sehwag", slug: "virender-sehwag", filename: "virender-sehwag.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Legend" },
  { number: 49, name: "Shikhar Dhawan", slug: "shikhar-dhawan", filename: "shikhar-dhawan.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Legend" },
  { number: 50, name: "Suresh Raina", slug: "suresh-raina", filename: "suresh-raina.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 51, name: "Sunil Gavaskar", slug: "sunil-gavaskar", filename: "sunil-gavaskar.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Legend" },
  { number: 52, name: "VVS Laxman", slug: "vvs-laxman", filename: "vvs-laxman.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 53, name: "Cheteshwar Pujara", slug: "cheteshwar-pujara", filename: "cheteshwar-pujara.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 54, name: "Ajinkya Rahane", slug: "ajinkya-rahane", filename: "ajinkya-rahane.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 55, name: "Gautam Gambhir", slug: "gautam-gambhir", filename: "gautam-gambhir.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Legend" },
  { number: 56, name: "Kapil Dev", slug: "kapil-dev", filename: "kapil-dev.jpg", role: "Pace All-Rounder / Captain", roleGroup: "All-rounder", category: "Legend" },
  { number: 57, name: "Ravichandran Ashwin", slug: "ravichandran-ashwin", filename: "ravichandran-ashwin.jpg", role: "Off-Spin All-Rounder", roleGroup: "All-rounder", category: "Legend" },
  { number: 58, name: "Anil Kumble", slug: "anil-kumble", filename: "anil-kumble.jpg", role: "Leg-Spinner", roleGroup: "Bowler", category: "Legend" },
  { number: 59, name: "Zaheer Khan", slug: "zaheer-khan", filename: "zaheer-khan.jpg", role: "Left-Arm Fast Bowler", roleGroup: "Bowler", category: "Legend" },
  { number: 60, name: "Harbhajan Singh", slug: "harbhajan-singh", filename: "harbhajan-singh.jpg", role: "Off-Spinner", roleGroup: "Bowler", category: "Legend" },
];