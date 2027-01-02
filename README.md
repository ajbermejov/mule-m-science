# MULE-M scientific website

<a id="mule-m-scientific-website-1145"></a>

<a id="mule-m-scientific-website-1144"></a>

<a id="mule-m-scientific-website-1143"></a>

<a id="mule-m-scientific-website-1142"></a>

<a id="mule-m-scientific-website-1141"></a>

<a id="mule-m-scientific-website-1140"></a>

<a id="mule-m-scientific-website-1131"></a>

<a id="mule-m-scientific-website-1130"></a>

<a id="mule-m-scientific-website-1121"></a>

<a id="mule-m-scientific-website-1120"></a>

<a id="mule-m-scientific-website-1110"></a>

<a id="mule-m-scientific-website-1100"></a>

<a id="mule-m-scientific-website-192"></a>

<a id="mule-m-scientific-website-191"></a>

<a id="mule-m-scientific-website-190"></a>

<a id="mule-m-scientific-website-180"></a>

Experiment links open the live [science website](https://mule-m.org/). To work offline, use the ZIP for the version you need. Check the ZIP against its SHA-256 checksum before extracting it. Use [SHA256SUMS.txt](SHA256SUMS.txt) to check the extracted files. [Report a security concern privately](SECURITY.md).

<a id="changes-after-website-release-1131"></a>

## Website 1.14.6

Search by ECG lead, measurement or edition. Press Enter to open the first result. Use the [publication list](publications.html#editions) to cite the edition you used. See the [release notes](updates.html#website-1-14-6), [privacy notice](privacy.html), and [terms of use](terms.html).

[Spatial sampling and wavefront localization](tissue.html#sampling) uses the same plane wave at four sampling intervals. The [website 1.13.1 ZIP](#website-1131) predates this exercise. To repeat a trial, keep the comparison CSV, its source record, and the activation map at the same settings. See the [verification steps](reproducibility.html#sampling-checks) and [CSV dictionary](measurement-units.txt).

The source record identifies the program that exported the CSV and the repository revision of the numerical code. It accompanies spatial sampling and sodium exports. Save it before downloading the next CSV.

Website and laboratory comparisons can have identical filenames. Keep them in separate folders. The website comparison starts with `website_version` and uses the activation map at the same `cursor_ms`. Laboratory 1.21.6 uses `laboratory_version` and a sampling map with row and column indices. The [laboratory guide](https://ajbermejov.github.io/MULE-M/modules/02/) describes that exercise.

## Cardiac sodium identifiability

[Laboratory](sodium.html) · [Five chapters](sodium-guide.html)

Open the extracted files together. Explore two-pulse stimulation in Beeler–Reuter, then switch to voltage clamp in the reduced human O’Hara–Rudy fast sodium model. Compare calculated examples, test time and voltage offsets and inspect the scaled Jacobian. The included figures and CSV files show results from simulations. Use the [model credits and terms](sodium.html#credits) with the examples. The [reproduction guide](reproducibility.html#sodium-checks) gives a numerical example to check against your results.

## Additional experiments

Open [Noise and the L-curve](l-curve.html). Change the signal-to-noise ratio (SNR) and the Tikhonov regularization parameter, inspect the angle β and compare the reconstruction with a known synthetic source on a ring. This teaching exercise is also available in the laboratory. It is for nonclinical use only.

Open the [ST–T and Gₓ experiments](explorar-en.html) or the [APD study](apd-islands.html). Historical links retain their settings and open in English.

[Choose a module guide](https://mule-m.org/laboratory.html#module-guides) or [open the laboratory guide index](https://ajbermejov.github.io/MULE-M/modules/). The guide pages are part of the laboratory download. The website download contains the experiments included in that release.

## Downloads and citations

[Cite website release 1.14.6](https://mule-m.org/publications.html#citation-website) · [CFF](CITATION.cff) · [BibTeX](citations/mule-m-science-1.14.6.bib) · [RIS](citations/mule-m-science-1.14.6.ris)

Include the page title, URL and access date when citing a web page. The [laboratory](https://ajbermejov.github.io/MULE-M/software.html) and the [textbook](https://ajbermejov.github.io/MULE-M/manual/en/textbook.html) have separate records. Their archive identifiers belong to the editions listed below.

[Download website 1.14.6 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.6/MULE-M-Science-1.14.6.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.6/MULE-M-Science-1.14.6.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.14.6)

[Download MULE-M 1.21.6 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.6/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.6/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.21.6)

Use the [software citation](https://mule-m.org/publications.html#citation-software) for the laboratory release that produced your results. MULE-M 1.21.6 and website 1.14.6 exchange profile files using the 1.14.0 and 1.9.0 exporters. The [verification guide](https://mule-m.org/reproducibility.html#session-checks) explains how to identify each version.

## Website 1.14.5

Search by module number, citation format or release name. Use the [publication list](publications.html#editions) to cite the edition you used. See the [release notes](updates.html#website-1-14-5), [privacy notice](privacy.html), and [terms of use](terms.html).

[Archived website 1.14.5 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.5/MULE-M-Science-1.14.5.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.5/MULE-M-Science-1.14.5.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.14.5)

[Archived MULE-M 1.21.5 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.5/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.5/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.21.5)

Website 1.14.5 · [BibTeX](citations/mule-m-science-1.14.5.bib) · [RIS](citations/mule-m-science-1.14.5.ris)

Laboratory 1.21.5 · [BibTeX](citations/MULE-M-1.21.5.bib) · [RIS](citations/MULE-M-1.21.5.ris)

## Website 1.14.4

Find citations by version and format, or paste a PubMed or DOI link for the [STAFF III article](publications.html#staff-iii). See the [release notes](updates.html#website-1-14-4), [privacy notice](privacy.html), and [terms of use](terms.html).

[Archived website 1.14.4 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.4/MULE-M-Science-1.14.4.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.4/MULE-M-Science-1.14.4.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.14.4)

[Archived MULE-M 1.21.4 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.4/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.4/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.21.4)

Website 1.14.4 · [BibTeX](citations/mule-m-science-1.14.4.bib) · [RIS](citations/mule-m-science-1.14.4.ris)

Laboratory 1.21.4 · [BibTeX](citations/MULE-M-1.21.4.bib) · [RIS](citations/MULE-M-1.21.4.ris)

## Website 1.14.3

The [STAFF III references](publications.html#staff-iii) link to the PubMed abstract, DOI and original text notice. Search by author, PMID or DOI. See the [release notes](updates.html#website-1-14-3), [privacy notice](privacy.html), and [terms of use](terms.html).

[Archived website 1.14.3 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.3/MULE-M-Science-1.14.3.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.3/MULE-M-Science-1.14.3.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.14.3)

[Archived MULE-M 1.21.3 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.3/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.3/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.21.3)

Website 1.14.3 · [BibTeX](citations/mule-m-science-1.14.3.bib) · [RIS](citations/mule-m-science-1.14.3.ris)

Laboratory 1.21.3 · [BibTeX](citations/MULE-M-1.21.3.bib) · [RIS](citations/MULE-M-1.21.3.ris)

## Website 1.14.2

The [V3 comparison](research.html#v3) and [lead II exercise](education.html#torso-ii) retain their illustrations if the viewer fails to load. See the [release notes](updates.html#website-1-14-2), [privacy notice](privacy.html), and [terms of use](terms.html).

[Archived website 1.14.2 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.2/MULE-M-Science-1.14.2.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.2/MULE-M-Science-1.14.2.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.14.2)

[Archived MULE-M 1.21.2 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.2/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.2/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.21.2)

Website 1.14.2 · [BibTeX](citations/mule-m-science-1.14.2.bib) · [RIS](citations/mule-m-science-1.14.2.ris)

Laboratory 1.21.2 · [BibTeX](citations/MULE-M-1.21.2.bib) · [RIS](citations/MULE-M-1.21.2.ris)

## Website 1.14.1

The [measurement dictionary](measurement-units.txt) explains the 44 pairs of beats at each pacing site and the units used in the profile comparison. The [ST–T guide](st-local/datos/metodo.txt) and [sodium guide](sodium-guide.html) clarify the exported fields and experimental protocols. See the [release notes](updates.html#website-1-14-1) for the accessibility changes.

[Archived website 1.14.1 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.1/MULE-M-Science-1.14.1.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.1/MULE-M-Science-1.14.1.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.14.1)

[Archived MULE-M 1.21.1 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.1/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.1/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.21.1)

Website 1.14.1 · [BibTeX](citations/mule-m-science-1.14.1.bib) · [RIS](citations/mule-m-science-1.14.1.ris)

Laboratory 1.21.1 · [BibTeX](citations/MULE-M-1.21.1.bib) · [RIS](citations/MULE-M-1.21.1.ris)

## Website 1.14.0

This release introduced the downloadable spatial sampling exercise and separate source records for sampling and sodium exports.

[Archived website 1.14.0 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.0/MULE-M-Science-1.14.0.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.14.0/MULE-M-Science-1.14.0.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.14.0)

[Archived MULE-M 1.21.0 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.0/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.21.0/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.21.0)

Website 1.14.0 · [BibTeX](citations/mule-m-science-1.14.0.bib) · [RIS](citations/mule-m-science-1.14.0.ris)

Laboratory 1.21.0 · [BibTeX](citations/MULE-M-1.21.0.bib) · [RIS](citations/MULE-M-1.21.0.ris)

## Website 1.13.1

The [isolated cell](cell.html) identifies the voltage threshold and timing of the sampled peak. The [sodium experiments](sodium.html) show signed peaks near zero and refine slope estimates near the pulse boundary. The [methods](sodium-guide.html#credits) document the stimulus integral and the limits of numerical convergence.

[Archived website 1.13.1 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.13.1/MULE-M-Science-1.13.1.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.13.1/MULE-M-Science-1.13.1.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.13.1)

[Archived MULE-M 1.20.0 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.20.0/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.20.0/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.20.0)

Website 1.13.1 · [BibTeX](citations/mule-m-science-1.13.1.bib) · [RIS](citations/mule-m-science-1.13.1.ris)

Laboratory 1.20.0 · [BibTeX](citations/MULE-M-1.20.0.bib) · [RIS](citations/MULE-M-1.20.0.ris) · [All archived citations](publications.html#earlier-citations)

## Website 1.13.0

[Archived website 1.13.0 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.13.0/MULE-M-Science-1.13.0.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.13.0/MULE-M-Science-1.13.0.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.13.0)

[Archived MULE-M 1.18.0 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.18.0/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.18.0/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.18.0)

Website 1.13.0 linked to MULE-M 1.18.0. See the [laboratory](citations/MULE-M-1.18.0.bib) and [website](citations/mule-m-science-1.13.0.bib) citation records.

## Website 1.12.1

[Archived website 1.12.1 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.12.1/MULE-M-Science-1.12.1.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.12.1/MULE-M-Science-1.12.1.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.12.1)

[Archived MULE-M 1.17.1 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.17.1/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.17.1/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.17.1)

Website 1.12.1 linked to MULE-M 1.17.1. The [laboratory](citations/MULE-M-1.17.1.bib) and [website](citations/mule-m-science-1.12.1.bib) BibTeX records identify those releases.

## Website 1.12.0

[Archived website 1.12.0 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.12.0/MULE-M-Science-1.12.0.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.12.0/MULE-M-Science-1.12.0.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.12.0)

[Archived MULE-M 1.17.0 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.17.0/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.17.0/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.17.0)

Website 1.12.0 linked to MULE-M 1.17.0. The [laboratory](citations/MULE-M-1.17.0.bib) and [website](citations/mule-m-science-1.12.0.bib) BibTeX records identify those releases.

## Website 1.11.0

[Archived website 1.11.0 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.11.0/MULE-M-Science-1.11.0.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.11.0/MULE-M-Science-1.11.0.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.11.0)

[Archived MULE-M 1.16.0 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.16.0/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.16.0/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.16.0)

Website 1.11.0 linked to MULE-M 1.16.0. The [laboratory](citations/MULE-M-1.16.0.bib) and [website](citations/mule-m-science-1.11.0.bib) BibTeX records identify those releases.

## Website 1.10.0

[Archived website 1.10.0 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.10.0/MULE-M-Science-1.10.0.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.10.0/MULE-M-Science-1.10.0.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.10.0)

[Archived MULE-M 1.15.0 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.15.0/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.15.0/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.15.0)

Website 1.10.0 linked to MULE-M 1.15.0. The [laboratory](citations/MULE-M-1.15.0.bib) and [website](citations/mule-m-science-1.10.0.bib) BibTeX records identify those releases.

## Website 1.9.2

[Archived website 1.9.2 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.9.2/MULE-M-Science-1.9.2.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.9.2/MULE-M-Science-1.9.2.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.9.2)

[Archived MULE-M 1.14.1 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.14.1/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.14.1/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.14.1)

Website 1.9.2 linked to MULE-M 1.14.1. The [laboratory](citations/MULE-M-1.14.1.bib) and [website](citations/mule-m-science-1.9.2.bib) BibTeX records identify those releases.

[Archived MULE-M 1.14.0 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.14.0/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.14.0/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.14.0)

[Archived website 1.9.1 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.9.1/MULE-M-Science-1.9.1.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.9.1/MULE-M-Science-1.9.1.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.9.1)

## Website 1.9.1

Open the [Brugada teaching diagram and J-point exercise](https://mule-m.org/research-objectives.html#brugada) from **Interactive laboratory**. The original methods remain under **Archived protocols**. The [research objectives](https://mule-m.org/research-objectives.html) also link to the ventricular tachycardia diagram and the recovery bounds used in the measurement checks.

Website 1.9.1 keeps the profile exporter from website 1.9.0 for compatibility with MULE-M 1.14.0. The profile JSON identifies that exporter as version 1.9.0. See the [verification guide](https://mule-m.org/reproducibility.html) for the versions associated with each model.

[Archived website 1.9.0 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.9.0/MULE-M-Science-1.9.0.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.9.0/MULE-M-Science-1.9.0.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.9.0)

<a id="website-172"></a>
<a id="website-180"></a>
## Website 1.9.0

The [privacy guide](https://mule-m.org/licenses.html#privacy) explains which laboratory modules keep local files and results in memory and how to clear them. For a registry in module 19 or 20, save the PR19 JSON file and check the saved copy before restarting.

Compare [tissue arrival times at fixed probes](https://mule-m.org/tissue.html#spatial-refinement), check the imposed and measured shifts in the [J-point exercise](https://mule-m.org/research-objectives.html#alignment) and exchange [profile sessions](https://mule-m.org/cell.html#profiles?grid=1) with MULE-M 1.14.0. Use the [verification guide](https://mule-m.org/reproducibility.html) to check a session. Record the software version, source model, settings and file checksums separately.

The website keeps the original comparison open when you follow a laboratory link. For an older link without a view, select either the difference or both curves in the laboratory. Earlier releases may lack the current file format or return link.

For offline use, extract all files together and open `index.html`. Online, start with [lead II](https://mule-m.org/#lead-ii), the [ventricular sections](https://mule-m.org/research.html#v3) or the [interactive thorax](https://mule-m.org/signals.html#thorax). The Lab links open advanced experiments over the network. The original measurements, references and archived book editions remain separate from this interface release.

[Earlier laboratory release · MULE-M 1.14.0](https://mule-m.org/updates.html#lab-1-14-0)

The laboratory ZIP includes [Module 12 · Track A V3](https://mule-m.org/track-a.html#offline). Extract all files and open **anatomy-speed.html** to run the practice offline.

[Study 130](https://mule-m.org/estudio130.html?lang=en) follows 87 early matches between two simulated signals as the recording poles, time markers, grid and cell model change. In the [four experiments](https://mule-m.org/explorar130.html?lang=en), compare the level at +60 ms and the mean slope from +40 to +80 ms. At one selected position on the 72-column grid the two signals meet all three early tolerances, yet their measured maxima are 80 ms apart. That three-part match fails on the other five grids at the same position. These simulations do not establish clinical criteria.

[Move the probe](https://mule-m.org/explorar130.html?lang=en&caso=2)

Use the [experiments](https://mule-m.org/explorar.html?lang=en) to examine two measurement choices. In [ST–T](https://mule-m.org/educacion-st.html?lang=en), predict which of two simulated signals will peak first, then move each timing marker. The fitted example loses its early agreement on the held-out mesh. In [Gₓ](https://mule-m.org/vasos.html?lang=en), vary the stimulated cap at fixed total charge, compare two numerical methods and inspect [three beats](https://mule-m.org/laboratorio-gx.html?lang=en#cycles). The bipolar area depends on electrode distance, time window and beat. These simulations do not establish a vascular mechanism in patients.

**Module 12 · [Two paths, one travel time](https://mule-m.org/track-a.html)** · Track A V3. Move two wave fronts, compare the speeds that fit an exact observation and find the range allowed by a tolerance. [Classroom materials](https://mule-m.org/education.html#track-a) and [analytic checks](https://mule-m.org/reproducibility.html#track-a) accompany the [laboratory exercise](https://ajbermejov.github.io/MULE-M/anatomy-speed.html?mode=guided). This idealized teaching example does not estimate conduction speed from a surface ECG.

**Research extension [APD islands and layers · KCL r2](https://mule-m.org/apd-islands.html#anatomy)** · Follow the two 1 mL controls to level 7, compare ventricular boundary contact and test a signed aVF contrast on five reduced KCL anatomies. The P-negative, X-positive result in case 03 did not recur in the four primary transfers. Cases 01 and 02 passed both final stability steps with two positive areas. Results are exploratory and apply to the prescribed sources. [Refinement](https://mule-m.org/apd-islands.html#refinement) · [Contact](https://mule-m.org/apd-islands.html#contact) · [Signed area](https://mule-m.org/apd-islands.html#polarity) · [Robustness](https://mule-m.org/apd-islands.html#robustness). The viewer uses precomputed samples in 180–560 ms. Original settings, exports and the r1 protocol are preserved. The source meshes are [Qian and Bishop, Whole Torso Computational Models](https://doi.org/10.5281/zenodo.7253863), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We use reduced meshes, transformed coordinates, projected electrodes and prescribed APD fields. Data and controls work offline in a copy of this tree.

**Research extension [APD islands and layers · KCL 03 r1](https://mule-m.org/apd-islands.html)** · Dataset kcl03-r1. Compare the simulated T waves of two equal-volume patterns in V3 and aVF. Inspect the 6 mL example, both 1 mL controls and the effect of the measurement window. The spatial test uses the original 180–560 ms window. This exploratory study is separate from I11-A. Use this source tree to run the extension offline. Previously released archives are unchanged.

[Visit mule-m.org](https://mule-m.org/) | [Teaching exercises](https://mule-m.org/education.html) | [Research protocols](https://mule-m.org/research.html) | [Laboratory software](https://github.com/ajbermejov/MULE-M)

MULE-M (*Multiscale Laboratory for Electrocardiology – Modeling*) simulates how electrical activity in the myocardium gives rise to the 12-lead electrocardiogram (ECG). This repository contains the website source code, teaching materials, and reference data for independent analysis.

The [browser experiments](https://mule-m.org/laboratory.html#experiments) [compare T waves across 12 leads](https://mule-m.org/cell.html#profiles?grid=1), [measure ST displacement](https://mule-m.org/st.html), and [test how signal alignment affects J-point measurements](https://mule-m.org/research-objectives.html#alignment). The [experiment directory](https://mule-m.org/laboratory.html) links to all 20 modules. MULE-M has not been validated for clinical use.

<details>
<summary>Previous downloads</summary>

[Download website 1.8.0 (ZIP)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.8.0/MULE-M-Science-1.8.0.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/mule-m-science/releases/download/v1.8.0/MULE-M-Science-1.8.0.zip.sha256) · [Release notes](https://github.com/ajbermejov/mule-m-science/releases/tag/v1.8.0)

[Download MULE-M 1.13.0 (ZIP)](https://github.com/ajbermejov/MULE-M/releases/download/v1.13.0/MULE-M-GitHub-Pages.zip) · [ZIP checksum (SHA-256)](https://github.com/ajbermejov/MULE-M/releases/download/v1.13.0/MULE-M-GitHub-Pages.zip.sha256) · [Release notes](https://github.com/ajbermejov/MULE-M/releases/tag/v1.13.0)

</details>

## Additional experiments in 1.6.0

- Simulate [wave propagation in cardiac tissue](https://mule-m.org/tissue.html) with the Mitchell–Schaeffer model.
- Use the [ECG lead equations](https://mule-m.org/formation.html) to examine how the reference potential and electrode connections affect each lead.
- Change the [lead selection](https://mule-m.org/selection.html) while keeping the predictions of the KCL 01 and Gerach models fixed.
- Compare the [ventricular gradient](https://mule-m.org/gradient.html) and regional recovery over 44 simulated beats at each of two pacing sites.
- Test whether two [ventricular recovery maps](https://mule-m.org/inverse.html) produce ECGs that agree within a specified tolerance.

The last three experiments reuse archived simulations or error tables from MULE-M laboratory 1.9.1. See the methods in each experiment for data sources, assumptions, and scope.

## Offline use

Extract the complete website archive and open `index.html` with JavaScript enabled. The [online home page](https://mule-m.org/) follows the latest deployment. Keep the files together. External references and the full laboratory require an internet connection. See the [change log](CHANGELOG.md) for the website release history.

## Reconstruct lead II from electrode potentials

In [Heart and thorax](https://mule-m.org/signals.html#thorax), select lead II with the electrodes in their default positions. At 202 ms, lead II is negative because the left leg electrode is at a lower potential than the right arm electrode.

In [kcl01-08.csv](kcl01-08.csv), find the row where `t_ms` equals 202. Subtract `RA_mV` from `LL_mV` before rounding and compare the result with `II_mV`. Both give **−0.440 mV** to three decimal places. Rotating the view leaves the electrodes in place and the voltage unchanged. Advancing the simulation by 1 ms changes the voltage to **−0.475 mV**.

The [reconstruction protocol](https://mule-m.org/reproducibility.html#thorax) gives the equations for all 12 leads. The simulation uses an [adapted version of Shuang Qian and Martin J. Bishop’s KCL 01 torso model](https://mule-m.org/about.html#anatomy08).

## How does lead selection affect model ranking?

Module 12 compares the predictions of KCL 01 and Gerach with five PTB-XL recordings. The [source table](https://github.com/ajbermejov/MULE-M/blob/10e2f5a2e64d86a30e7132f4e93a43bfe55c2c89/results/seleccion/errores.csv) gives the root mean square error (RMSE) for each model, recording, and lead.

Keep the predictions fixed and assign a weight of 1 to leads I, II, and V1–V6. Run the comparison twice, assigning leads III, aVR, aVL, and aVF a weight of 0 on the first pass and 1 on the second. For each model, take the square root of the weighted mean of the squared RMSE values across recordings and leads. Subtract the pooled RMSE for Gerach from that for KCL 01.

| Weight of each additional lead | Difference in pooled RMSE | Model with lower error |
| ---: | ---: | --- |
| 0 | −2.382 µV | KCL 01 |
| 1 | +1.864 µV | Gerach |

Including the four additional leads reversed the [model ranking](https://ajbermejov.github.io/forward-ecg-modeling.html#comparison) in this sample. To assess the influence of individual recordings, [repeat the comparison](https://mule-m.org/reproducibility.html#weighting) five times, omitting one recording at a time. Use the [independent verification protocol](https://mule-m.org/contribute.html#replication) to determine whether any lead weight gives both models the same pooled RMSE.

## Research and teaching

- [Alignment and the J point](https://mule-m.org/research-objectives.html#alignment) uses two synthetic ECGs sampled at 1,000 Hz to examine how interpolation affects measurements near ±5 µV.
- The [research objectives](https://mule-m.org/research-objectives.html) describe proposed studies of the forward and inverse problems of electrocardiography and the interpretation of ECG waveforms.
- The [teaching collection](https://mule-m.org/education.html#books) includes the scientific manual, a workbook, and supplementary calculations.

## Citation and reuse

The website and laboratory have [separate release histories](https://mule-m.org/updates.html). Cite the program you ran. For a laboratory simulation, give its version. For a website simulation, give the website release or the calculation revision in the source record, the page URL, and the access date. For a lesson or figure, identify the website edition and the underlying data source. The lead II and model ranking examples use reference data from [MULE-M 1.8.0](https://github.com/ajbermejov/MULE-M/tree/10e2f5a2e64d86a30e7132f4e93a43bfe55c2c89). The [citation guide](https://mule-m.org/publications.html) covers other releases and exercises.

See the [terms of use and component licenses](https://mule-m.org/licenses.html) before reusing code, figures, or data.

### Archived editions on Zenodo

The software and book have separate records. The version numbers below refer to those deposits. Cite the website separately when you use a web experiment.

- Laboratory software 1.9.2 — [10.5281/zenodo.25729477](https://doi.org/10.5281/zenodo.25729477)
- *Computational Electrocardiography: Biophysical Foundations and Numerical Methods*, edition 1.9.2 — [10.5281/zenodo.25729586](https://doi.org/10.5281/zenodo.25729586)

### Version 1.8.1 on Zenodo

- MULE-M software — [10.5281/zenodo.25685018](https://doi.org/10.5281/zenodo.25685018)
- *Computational Electrocardiography: Biophysical Foundations and Numerical Methods* — [10.5281/zenodo.25685020](https://doi.org/10.5281/zenodo.25685020)

## Author and contact

[Alejandro Jesús Bermejo Valdés](https://ajbermejov.github.io/) | [Publications and data](https://ajbermejov.github.io/publications.html) | [GitHub](https://github.com/ajbermejov) | [ORCID](https://orcid.org/0000-0002-8407-487X) · [ORCID public record](https://pub.orcid.org/v3.0/0000-0002-8407-487X/person) | [Research inquiries](https://mule-m.org/#contact)
