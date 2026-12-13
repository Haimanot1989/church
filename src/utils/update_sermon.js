const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const {
  capitalizeTitle,
  convertTitleToFileName
} = require("./strManipulators");

// Path to the sermons.json file
const filePath = path.join(__dirname, "../components/data/sermons.json");
const podFilePath = path.join(__dirname, "../components/data/podcasts.json");

// Load the JSON file
const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
const podData = JSON.parse(fs.readFileSync(podFilePath, "utf8"));

// Array of new sermon objects
const newSermons = [
  {
    rawTitle:
      "THE ONE LIFELINE: Why the Name of Jesus Is the Only Rescue for Your Soul",
    summary: `Acts 4:12 declares, “Neither is there salvation in any other: for there is none other name under heaven given among men, whereby we must be saved.” Jesus is the only lifeline for the human soul because He alone is the Savior who came to rescue those unable to save themselves. God declared, “I, even I, am the Lord; and beside me there is no saviour” (Isaiah 43:11), and “there is none else” (Isaiah 45:5). This one God revealed Himself in Jesus Christ, in whom “dwelleth all the fulness of the Godhead bodily” (Colossians 2:9).
Human goodness cannot earn salvation. God is holy (Habakkuk 1:13), while “all our righteousnesses are as filthy rags” (Isaiah 64:6). The law exposes our inability to make ourselves clean; the cross shows that only God could pay our debt. Yet salvation is offered through God’s love: “whosoever believeth in him should not perish, but have everlasting life” (John 3:16). Jesus came to save the world (John 3:17), giving new birth (John 3:3).
Peter’s instruction was clear: “Repent, and be baptized every one of you in the name of Jesus Christ for the remission of sins,” and receive the gift of the Holy Ghost (Acts 2:38). God has exalted Jesus’ name above every name (Philippians 2:9–11). The resurrection confirms Jesus’ authority; without it faith is vain (1 Corinthians 15:17). The apostles preached the risen Lord with conviction.
No past sin is beyond cleansing: “The blood of Jesus Christ his Son cleanseth us from all sin” (1 John 1:7); scarlet sins can become white as snow (Isaiah 1:18). Salvation must not be postponed: “now is the day of salvation” (2 Corinthians 6:2). Therefore, stop trusting in yourself, call on Jesus, repent, be baptized in His name, and receive the Holy Ghost. The only Savior offers rescue today.
`,
    imgRef:
      "https://answeredfaith.com/item/acts-412-printable-bible-verse-art/",
    pages: 4,
    recordedDate: "2026-12-12"
  }
];

// Function to add new sermons to the beginning of the sermons array
newSermons.forEach(sermon => {
  const formattedTitle = capitalizeTitle(sermon.rawTitle);
  const fileName = convertTitleToFileName(sermon.rawTitle);
  const formattedSummary = sermon.summary.replace(/\n/g, "\n");

  const newSermon = {
    title: formattedTitle,
    summary: formattedSummary,
    pdfLink: `/sermons/${fileName}.pdf`,
    image: `/sermons/${fileName}.png`,
    imgRef: sermon.imgRef,
    pages: sermon.pages,
    recordedDate: sermon.recordedDate
  };

  const newPodEpisodeMetaData = {
    episodeUrl: "https://player.rss.com/onlyjesus/3106336?theme=dark",
    sermonUrl: `/sermons/${fileName}.pdf`,
    title: `#176: ${formattedTitle}`
  };

  data.sermons.unshift(newSermon);
  podData.episodes.push(newPodEpisodeMetaData);

  const tmpDir = path.join(process.env.HOME, "Downloads/tmp_sermons");
  const sermonsDir = path.join(__dirname, "../../public/sermons");

  if (!fs.existsSync(sermonsDir)) {
    fs.mkdirSync(sermonsDir, { recursive: true });
  }

  // Read files from tmp_sermons directory
  const files = fs.readdirSync(tmpDir);

  files.forEach(file => {
    const oldPath = path.join(tmpDir, file);
    let newPath;

    if (file.endsWith(".pdf")) {
      newPath = path.join(sermonsDir, `${fileName}.pdf`);
    } else {
      newPath = path.join(sermonsDir, `${fileName}.png`);
    }

    fs.renameSync(oldPath, newPath);
  });
});

// Save the updated JSON file
fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
fs.writeFileSync(podFilePath, JSON.stringify(podData, null, 2), "utf8");

// Run Prettier on the updated JSON file
exec(`npx prettier --write ${filePath}`, (error, stdout, stderr) => {
  if (error) {
    console.error(`Error running Prettier: ${error.message}`);
    return;
  }
  if (stderr) {
    console.error(`Prettier stderr: ${stderr}`);
    return;
  }
  console.log(`Prettier stdout: ${stdout}`);
  console.log("sermons.json has been updated and formatted successfully.");
});
