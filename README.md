# MULE-M scientific website 1.4.0

[Visit mule-m.org](https://mule-m.org/) | [Teaching exercises](https://mule-m.org/education.html) | [Research protocols](https://mule-m.org/research.html) | [Laboratory software](https://github.com/ajbermejov/MULE-M)

MULE-M (*Multiscale Laboratory for Electrocardiology – Modeling*) simulates how electrical activity in the myocardium gives rise to the 12-lead electrocardiogram (ECG). This repository contains the website source code, teaching materials, and reference data for independent analysis.

The [browser experiments](laboratory.html#experiments) include the isolated cell, [twelve-lead T-wave comparison](cell.html#profiles?grid=1), electrode placement, cardiac mesh viewer, lead weighting, [ST displacement](st.html) and [J-point alignment](research-objectives.html#alignment). The [experiment directory](https://mule-m.org/laboratory.html) links to all 20 modules. MULE-M has not been validated for clinical use.

## Experiments in 1.4.0

- [Tissue propagation](tissue.html) computes a Mitchell–Schaeffer wave on an idealized sheet.
- [ECG lead equations](formation.html) calculates all leads from the ten electrode potentials. Module 08 passes the selected sites to the matrix.
- [Lead selection](selection.html) compares fixed predictions across leads and records.
- [Ventricular gradient](gradient.html) recalculates the paired contrasts from the archived O’Hara–Rudy beats.
- [Recovery maps](inverse.html) compares selected I11-A examples and their per-lead electrical errors.

The last three experiments reuse archived simulations or error tables from MULE-M laboratory 1.9.1. See the methods in each experiment for data sources, assumptions and scope.

## Offline use

Extract the complete website archive and open [index.html](index.html) with JavaScript enabled. Keep the files together. External references and the advanced laboratory require an internet connection. See the [change log](CHANGELOG.md) for the website release history.

## Reconstruct lead II from electrode potentials

In [Heart and thorax](https://mule-m.org/#thorax), select lead II at 202 ms with the electrodes in their default positions. At this point in the simulated beat, the left leg electrode is at a lower potential than the right arm electrode, so lead II is negative.

In [kcl01-08.csv](kcl01-08.csv), find the row where `t_ms` equals 202. Subtract `RA_mV` from `LL_mV` before rounding and compare the result with `II_mV`. Both give **−0.440 mV** to three decimal places. Rotating the view leaves the electrodes in place and the voltage unchanged. Advancing the simulation by 1 ms changes the voltage to **−0.475 mV**.

The [reconstruction protocol](https://mule-m.org/reproducibility.html#thorax) gives the equations for all 12 leads. The simulation uses an [adapted version of Shuang Qian and Martin J. Bishop’s KCL 01 torso model](https://mule-m.org/about.html#anatomy08).

## How does lead selection affect model ranking?

Module 12 compares predictions from the KCL 01 and Gerach models against five ECGs from PTB-XL. The [source table](https://github.com/ajbermejov/MULE-M/blob/10e2f5a2e64d86a30e7132f4e93a43bfe55c2c89/results/seleccion/errores.csv) gives the root mean square error (RMSE) for each model, recording, and lead.

Keep the predictions fixed and assign a weight of 1 to leads I, II, and V1–V6. Run the comparison twice, assigning leads III, aVR, aVL, and aVF a weight of 0 on the first pass and 1 on the second. For each model, take the square root of the weighted mean of the squared RMSE values across recordings and leads. Subtract the pooled RMSE for Gerach from that for KCL 01.

| Weight of each additional lead | Difference in pooled RMSE | Model with lower error |
| ---: | ---: | --- |
| 0 | −2.382 µV | KCL 01 |
| 1 | +1.864 µV | Gerach |

Including the four additional leads reversed the ranking in this sample. To assess the influence of individual recordings, [repeat the comparison](https://mule-m.org/reproducibility.html#weighting) five times, omitting one recording at a time. The [independent verification protocol](https://mule-m.org/contribute.html) describes how to check for a weight at which the models have equal error.

## Research and teaching

- [Alignment and the J point](https://mule-m.org/research-objectives.html#alignment) uses two synthetic ECGs sampled at 1,000 Hz to examine how interpolation affects measurements near ±5 µV.
- The [research objectives](https://mule-m.org/research-objectives.html) describe proposed studies of the forward and inverse problems of electrocardiography and the interpretation of ECG waveforms.
- The [teaching collection](https://mule-m.org/education.html#books) includes the scientific manual, a workbook, and supplementary calculations.

## Citation and reuse

The website and laboratory have [separate release histories](https://mule-m.org/updates.html). For a simulation, cite the laboratory version that produced the data. For a lesson or figure, identify the website version and the underlying data source. The lead II and model ranking examples use reference data from [MULE-M 1.8.0](https://github.com/ajbermejov/MULE-M/tree/10e2f5a2e64d86a30e7132f4e93a43bfe55c2c89). The [citation guide](https://mule-m.org/publications.html) covers other releases and exercises.

See the [terms of use and component licenses](https://mule-m.org/licenses.html) before reusing code, figures, or data.

### Version 1.8.1 on Zenodo

- MULE-M software — [10.5281/zenodo.25685018](https://doi.org/10.5281/zenodo.25685018)
- *Computational Electrocardiography: Biophysical Foundations and Numerical Methods* — [10.5281/zenodo.25685020](https://doi.org/10.5281/zenodo.25685020)

## Author and contact

[Alejandro Jesús Bermejo Valdés](https://ajbermejov.github.io/) | [Publications and data](https://ajbermejov.github.io/publications.html) | [GitHub](https://github.com/ajbermejov) | [ORCID](https://orcid.org/0000-0002-8407-487X) | [Research inquiries](https://mule-m.org/#contact)
