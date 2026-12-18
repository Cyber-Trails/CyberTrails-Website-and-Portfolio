// CIPHER page: repairs, fortifying and tests glass cards. Source: Current_Updates/CIPHER_Repairs_and_Tests_Cards_2026-12-14.txt.
// Wording as in the file; only the name Loy is swapped for Mildred (Loy, 15 Dec). One held card (the on-device mind) is left out for Loy to decide.
// Each card: [label, title, text, state]. State is shown as a chip: PASSED, FIX BUILT / NOT LIVE YET, IN TEST, LINED UP, STILL OPEN.
export default {
  asOf: 'As of 14 December 2026.',
  closing: 'Passed means passed on the tests that were run. It is not a certification. CIPHER is tested and repaired every day.',
  groups: [
    { id: "A", h: "Being repaired and fortified", cards: [
      ["FORTIFIED, LIVE", "Private stays private", "A fix that keeps anything marked private from leaving her Mac went live on 13 December and was accepted by Mildred.", "PASSED"],
      ["BEING REPAIRED", "A stronger security fix set", "A set of security repairs is built and has passed its checks. It goes live only after Mildred approves it.", "FIX BUILT / NOT LIVE YET"],
      ["BEING REPAIRED", "Four gates, repairs ready", "Four of the fourteen security gates have repairs built and waiting for Mildred's approval.", "FIX BUILT / NOT LIVE YET"],
      ["BEING FORTIFIED", "A mind that stays on his Mac", "A faster on-device mind is built and tested, so more of his thinking happens without leaving her Mac. It waits for Mildred's approval.", "FIX BUILT / NOT LIVE YET"],
      ["BEING REPAIRED", "Knowing when to stop", "A repair to how he hears \"stop\" and finishes his sentences was tried on real microphones with Mildred on 15 December. It found one more thing, now fixed. It waits for Mildred's approval.", "IN TEST"],
      ["STILL OPEN", "One gate still open", "One of the fourteen gates has not passed its test yet. Its repair is built but not live.", "STILL OPEN"],
      ["BEING REBUILT", "The rebuild is unfinished", "A larger rebuild of CIPHER's foundations is not complete. Mildred declared it unfinished and it is not part of the live system yet.", "STILL OPEN"],
      ["FOUND AND CONTAINED", "A privacy fault, found and fixed", "On 12 December a privacy fault was found and contained the same day; the repair went live on 13 December. We publish it because honest engineering shows its faults.", "PASSED (fixed)"]
    ] },
    { id: "A2", h: "Known issues we are working on", cards: [
      ["KNOWN ISSUE", "He sometimes hears himself", "Now and then CIPHER picks up his own voice through the microphone. A fix is built and being tested. It is not live yet.", "IN TEST"],
      ["KNOWN ISSUE", "Cut off mid-sentence", "Sometimes he stops talking or ends a sentence too early. A repair is built, tried on real microphones with Mildred, and waiting for her approval.", "IN TEST"],
      ["KNOWN ISSUE", "Missing his wake word", "Once in a while he does not respond when called. We are tuning it.", "LINED UP"],
      ["KNOWN ISSUE", "Recognizing Mildred's voice", "Recognizing her voice is good but not perfect yet. More testing is lined up.", "LINED UP"],
      ["KNOWN ISSUE", "Backups running late", "His nightly backups have been behind. Getting them back on schedule, and proving he can be restored, is on the list.", "STILL OPEN"],
      ["KNOWN ISSUE", "Not everything is accepted yet", "Some parts that are live are still waiting for Mildred's own test and acceptance.", "IN TEST"]
    ] },
    { id: "B", h: "Tests: done and passed", cards: [
      ["TESTS DONE", "Each gate tested on its own", "On 13 and 14 December each of the fourteen security gates was tested on a copy of the live system.", "IN TEST (complete for this round)"],
      ["TESTS PASSED", "Nine gates passed", "Identity and eight more gates passed their tests: nine of fourteen.", "PASSED"],
      ["TESTS PASSED", "Four of five bundles passed", "Four of the five security bundles passed when tested as whole bundles.", "PASSED"],
      ["TEST NOT PASSED", "One bundle did not pass", "One of the five bundles did not pass its test on the live system. The repair is built and waits for Mildred's approval.", "FIX BUILT / NOT LIVE YET"],
      ["TESTS PASSED", "First tests, 2026 summer", "The first security gates were tested as they were written in August and September: the Owner Gate, permissions, her identity step and the five bundles. History, not a statement about today.", "PASSED (historical)"]
    ] },
    { id: "C", h: "Tests: started", cards: [
      ["TEST STARTED", "The stop-and-finish repair", "The repair for stopping and finishing his sentences passed all its automatic checks, the real-path check and a microphone test with Mildred. It waits for her approval.", "IN TEST"],
      ["TEST STARTED", "The security fix set, checked", "The security fix set passed all its automatic checks and a real-path check, and is waiting for Mildred's approval before any live test.", "IN TEST"]
    ] },
    { id: "D", h: "Tests lined up", cards: [
      ["LINED UP", "Re-test every repaired gate", "When the repairs go live, each of the four repaired gates is tested again on the live system.", "LINED UP"],
      ["LINED UP", "The failed test, again", "The bundle that did not pass is tested again once its repair is live.", "LINED UP"],
      ["LINED UP", "The open gate, tested live", "The gate that is still open gets a live test once its repair is live.", "LINED UP"],
      ["LINED UP", "Real Touch ID and password check", "Her real Touch ID and password prompts are tested end to end, with Mildred at the keyboard.", "LINED UP"],
      ["LINED UP", "AI-application risk list, round two", "Ten well-known risks for AI applications are being tested. Live test, 4 December 2026: 4 of 10 risks passed, 2 failed and 4 were not run. We are working through all ten.", "LINED UP"],
      ["LINED UP", "Microphone test, both mics", "A hands-on test of hearing and stopping on both microphones was done with Mildred's permission on 15 December. One repeat after the last fix is still to come.", "IN TEST"],
      ["LINED UP", "Backup and restore drill", "A drill that proves CIPHER can be restored from his backups, not just backed up.", "LINED UP"],
      ["LINED UP", "An outside pair of eyes", "No independent outside security test has been done yet. It is on the list.", "STILL OPEN"]
    ] },
  ],
};
