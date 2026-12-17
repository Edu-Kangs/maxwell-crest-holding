/* Maxwell Crest Holding: site content (services, fees, fields).
   Edit fees and wording here. The backend reads this same file, so both stay in step. */
window.MC = window.MC || {};
MC.cats={1:'Review process',2:'Access and open access',3:'Paper type',4:'Journal scope and quality'};
MC.M=['Independent experts check each paper before publication. The standard for serious research.',
'Only the editors check articles. Common in trade, professional and popular-science magazines.',
'Little or no formal checking: newsletters, bulletins, white papers, some conference outlets.',
'Free to publish; readers or libraries pay to read. Many now also offer a paid open option (hybrid).',
'Free to read; the author usually pays an article processing charge (APC), often USD 1,000-5,000.',
'Free to read and free to publish; funded by universities, societies or agencies.',
'Subscription journal where the author can pay to make one paper open access.',
'The author posts an accepted copy in a repository; the journal itself may be subscription.',
'New studies, experiments and data.',
'Summaries of existing research: literature reviews, systematic reviews, meta-analyses.',
'Brief, fast reports of important results.',
'Single cases: patients, failures, projects, organisations.',
'New techniques, software tools or datasets.',
'Papers presented at conferences. Carry real weight in engineering and computing.',
'Publish across many fields.',
'Focus on one field or sub-field.',
'Listed in major indexes, which signals basic quality. Ranked by impact factor, CiteScore or SJR quartile (Q1 = top 25%).',
'Charge fees without real peer review. Signs: guaranteed acceptance, review in days, spam invitations, no real indexing.'];
MC.INC=[["Language editing of the full manuscript", "Formatting to the journal's author guidelines", "Cover letter", "Support with responses to reviewers through each round"], ["Article editing", "Pitch letter to the magazine editor"], ["Proofreading", "Layout of a newsletter piece, bulletin or white paper"], ["Journal shortlist", "Formatting to author guidelines", "Online submission"], ["Journal shortlist", "APC budgeting and waiver check", "Formatting", "Submission (APC not included)"], ["Search for fee-free (diamond) journals", "Formatting", "Submission"], ["Formatting", "Submission", "Open-access option and funder-mandate advice"], ["Repository deposit", "Copyright and embargo check"], ["Statistical and data-analysis review", "Full manuscript editing"], ["Literature search strategy", "PRISMA flow diagram", "Reference management"], ["Condensing to the word limit", "Fast-turnaround formatting"], ["Case structuring (for example the CARE checklist in medicine)", "Editing"], ["Data and code documentation", "Repository and DOI setup", "Data-paper editing"], ["Conference template formatting (for example IEEE)", "Abstract editing", "Submission"], ["Abstract and significance statement editing for a broad audience", "Cover letter"], ["Technical editing by a subject specialist"], ["Journal shortlist report", "Indexing and quartile verification"], ["Journal vetting report", "Check against major indexes and predatory-journal warning signs"]];
MC.slugs={1:'review',2:'access',3:'paper',4:'scope'};
MC.S=[
[1,'Peer-reviewed journals','Full submission support: language editing, journal formatting, cover letter and response-to-reviewers support.','Whole manuscript through review rounds',2500],
[1,'Editorial-reviewed magazines','Article editing and a pitch letter for a trade or professional magazine.','One short article, one editor',800],
[1,'Non-reviewed publications','Proofreading and layout of a newsletter piece, bulletin or white paper.','Light edit only',500],
[2,'Subscription journals','Journal selection, formatting to author guidelines and online submission.','Shortlist and one formatted submission',1200],
[2,'Gold open access','Journal selection with APC budgeting and waiver check, formatting and submission. APC not included.','Adds fee and waiver research',1500],
[2,'Diamond open access','Search for fee-free (diamond) journals, formatting and submission.','Shortlist and one formatted submission',1000],
[2,'Hybrid journals','Formatting and submission plus open-access option and funder-mandate advice.','Submission and licence advice',1200],
[2,'Green open access','Repository deposit with copyright and embargo check.','One deposit, policy check',500],
[3,'Original research','Statistical and data-analysis review with full manuscript editing.','Data check and full edit',2500],
[3,'Review articles','Literature search strategy, PRISMA flow diagram and reference management.','Search design and screening support',2000],
[3,'Letters and short communications','Condensing to the word limit and fast-turnaround formatting.','Short text, fast turnaround',700],
[3,'Case reports and case studies','Case structuring (for example the CARE checklist in medicine) and editing.','One case, guideline check',900],
[3,'Methods, software and data papers','Data and code documentation, repository and DOI setup, and data-paper editing.','Data and code curation and edit',1800],
[3,'Conference proceedings','Conference template formatting (for example IEEE), abstract editing and submission.','Template and abstract',800],
[4,'Multidisciplinary journals','Editing for a broad audience: abstract, significance statement and cover letter.','High-visibility framing',1500],
[4,'Discipline-specific journals','Technical editing by a subject specialist.','Specialist full edit',1500],
[4,'Indexed journal shortlist','Journal shortlist report with indexing and quartile verification.','Research report only',600],
[4,'Predatory-journal check','Journal vetting report that checks whether a journal is predatory.','Single-journal check',500]];
MC.A=[
['Natural Sciences','Physics, chemistry, biology, mathematics, earth and space sciences','Web of Science (SCIE), Scopus, CAS, MathSciNet'],
['Engineering and Technology','Electrical, mechanical, civil, chemical and computer engineering, IT','Scopus, IEEE Xplore, Compendex, Web of Science'],
['Medicine and Health Sciences','Medicine, nursing, pharmacy, public health, biomedical engineering','MEDLINE / PubMed, Embase, CINAHL, Cochrane Library'],
['Agriculture and Environment','Agronomy, soil, food science, animal science, environmental science','CAB Abstracts, AGRICOLA, AGRIS, Scopus'],
['Business and Economics','Finance, accounting, management, marketing, economics','Web of Science (SSCI), Scopus, EconLit, ABI/INFORM'],
['Social Sciences and Education','Sociology, psychology, political science, education, law','Web of Science (SSCI), Scopus, ERIC, APA PsycINFO'],
['Arts and Humanities','Literature, history, philosophy, languages, religion, arts','A&HCI, Scopus, MLA International Bibliography']];
