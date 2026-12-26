const villages = ["MahaveerNagar", "Palaspalli", "Ganganagar"];

const farmerProfiles = [
  { name: "Ramesh Kumar", mobileNumber: "+919876540001", email: "ramesh.kumar01@example.com" },
  { name: "Suresh Patel", mobileNumber: "+919876540002", email: "suresh.patel02@example.com" },
  { name: "Rajesh Singh", mobileNumber: "+919876540003", email: "rajesh.singh03@example.com" },
  { name: "Mohan Das", mobileNumber: "+919876540004", email: "mohan.das04@example.com" },
  { name: "Ajay Mishra", mobileNumber: "+919876540005", email: "ajay.mishra05@example.com" },
  { name: "Prakash Rout", mobileNumber: "+919876540006", email: "prakash.rout06@example.com" },
  { name: "Ganesh Behera", mobileNumber: "+919876540007", email: "ganesh.behera07@example.com" },
  { name: "Manoj Sahu", mobileNumber: "+919876540008", email: "manoj.sahu08@example.com" },
  { name: "Bikash Nayak", mobileNumber: "+919876540009", email: "bikash.nayak09@example.com" },
  { name: "Debendra Jena", mobileNumber: "+919876540010", email: "debendra.jena10@example.com" },
  { name: "Hari Prasad", mobileNumber: "+919876540011", email: "hari.prasad11@example.com" },
  { name: "Kailash Rout", mobileNumber: "+919876540012", email: "kailash.rout12@example.com" },
  { name: "Niranjan Das", mobileNumber: "+919876540013", email: "niranjan.das13@example.com" },
  { name: "Subash Chandra", mobileNumber: "+919876540014", email: "subash.chandra14@example.com" },
  { name: "Laxman Pradhan", mobileNumber: "+919876540015", email: "laxman.pradhan15@example.com" },
  { name: "Rabi Kumar", mobileNumber: "+919876540016", email: "rabi.kumar16@example.com" },
  { name: "Sanjay Mohanty", mobileNumber: "+919876540017", email: "sanjay.mohanty17@example.com" },
  { name: "Dillip Behera", mobileNumber: "+919876540018", email: "dillip.behera18@example.com" },
  { name: "Ashok Sethi", mobileNumber: "+919876540019", email: "ashok.sethi19@example.com" },
  { name: "Purna Chandra", mobileNumber: "+919876540020", email: "purna.chandra20@example.com" },
  { name: "Gopal Nayak", mobileNumber: "+919876540021", email: "gopal.nayak21@example.com" },
  { name: "Raghunath Sahu", mobileNumber: "+919876540022", email: "raghunath.sahu22@example.com" },
  { name: "Madhab Das", mobileNumber: "+919876540023", email: "madhab.das23@example.com" },
  { name: "Siba Prasad", mobileNumber: "+919876540024", email: "siba.prasad24@example.com" },
  { name: "Kartik Swain", mobileNumber: "+919876540025", email: "kartik.swain25@example.com" },
  { name: "Basant Kumar", mobileNumber: "+919876540026", email: "basant.kumar26@example.com" },
  { name: "Tapan Mahapatra", mobileNumber: "+919876540027", email: "tapan.mahapatra27@example.com" },
  { name: "Sudhir Pradhan", mobileNumber: "+919876540028", email: "sudhir.pradhan28@example.com" },
  { name: "Narayan Jena", mobileNumber: "+919876540029", email: "narayan.jena29@example.com" },
  { name: "Bhabani Shankar", mobileNumber: "+919876540030", email: "bhabani.shankar30@example.com" },
  { name: "Chandan Sahu", mobileNumber: "+919876540031", email: "chandan.sahu31@example.com" },
  { name: "Prafulla Behera", mobileNumber: "+919876540032", email: "prafulla.behera32@example.com" },
  { name: "Biren Kumar", mobileNumber: "+919876540033", email: "biren.kumar33@example.com" },
  { name: "Jagannath Das", mobileNumber: "+919876540034", email: "jagannath.das34@example.com" },
  { name: "Satyabrata Rout", mobileNumber: "+919876540035", email: "satyabrata.rout35@example.com" },
  { name: "Umesh Patel", mobileNumber: "+919876540036", email: "umesh.patel36@example.com" },
  { name: "Dinesh Kumar", mobileNumber: "+919876540037", email: "dinesh.kumar37@example.com" },
  { name: "Ranjit Mohanty", mobileNumber: "+919876540038", email: "ranjit.mohanty38@example.com" },
  { name: "Sambit Nayak", mobileNumber: "+919876540039", email: "sambit.nayak39@example.com" },
  { name: "Kedar Sahu", mobileNumber: "+919876540040", email: "kedar.sahu40@example.com" },
  { name: "Balaram Pradhan", mobileNumber: "+919876540041", email: "balaram.pradhan41@example.com" },
  { name: "Nabin Das", mobileNumber: "+919876540042", email: "nabin.das42@example.com" },
  { name: "Srikant Behera", mobileNumber: "+919876540043", email: "srikant.behera43@example.com" },
  { name: "Pradip Jena", mobileNumber: "+919876540044", email: "pradip.jena44@example.com" },
  { name: "Rameshwar Swain", mobileNumber: "+919876540045", email: "rameshwar.swain45@example.com" },
  { name: "Sushant Kumar", mobileNumber: "+919876540046", email: "sushant.kumar46@example.com" },
  { name: "Prasanta Rout", mobileNumber: "+919876540047", email: "prasanta.rout47@example.com" },
  { name: "Milan Sahu", mobileNumber: "+919876540048", email: "milan.sahu48@example.com" },
  { name: "Rakesh Mohanty", mobileNumber: "+919876540049", email: "rakesh.mohanty49@example.com" },
  { name: "Suresh Behera", mobileNumber: "+919876540050", email: "suresh.behera50@example.com" },
];

const farmers = farmerProfiles.map((farmer, index) => ({
  ...farmer,
  villageName: villages[Math.floor(index * villages.length / farmerProfiles.length)],
}));

const breeds = ["Boer", "Saanen", "Jamunapari", "Beetal", "Barbari"];
const sexes = ["MALE", "FEMALE", "UNKNOWN"];
const goats = farmers.map((farmer, index) => ({
  tagNumber: `GOAT-${String(index + 1).padStart(3, "0")}`,
  breed: breeds[index % breeds.length],
  sex: sexes[index % sexes.length],
  dateOfBirth: new Date(Date.UTC(2024, 0, index + 1)),
  ownerMobileNumber: farmer.mobileNumber,
}));

export const seedData = {
  villages,
  vaccineRules: [
    { vaccineName: "Vaccine A", firstDoseDaysAfterBirth: 90, repeatDaysAfterDose: 180 },
    { vaccineName: "Vaccine B", firstDoseDaysAfterBirth: 120, repeatDaysAfterDose: 365 },
  ],
  farmers,
  goats,
};
