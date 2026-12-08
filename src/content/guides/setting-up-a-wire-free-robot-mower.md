---
title: Setting up a wire-free robot mower
description: Where an RTK antenna goes, how vision and LiDAR maps are drawn, and how no-go zones differ by brand.
slug: setting-up-a-wire-free-robot-mower
updated: 2026-12-08
status: published
order: 1
faqs:
  - question: Does wire-free mean there is nothing to install?
    answer: >-
      A wire-free mower does not use a buried perimeter loop. It still needs a charging station. An RTK model may also need a base antenna in the yard, unless that model is on a network RTK service the maker says is available there.
  - question: What happens if the RTK antenna moves after the map is saved?
    answer: >-
      Navimow’s H, i, and X4 manuals say a moved primary antenna means a new map. Mammotion’s support page says a moved RTK reference station offsets the map, so the map has to be deleted and drawn again. Husqvarna’s winter guide says an EPOS reference station put back in its original position keeps the virtual boundaries; a different position means those boundaries are created again.
  - question: What is a no-go zone on these mowers?
    answer: >-
      It is a mapped area the mower is told not to enter. Navimow calls it an off-limit island. ECOVACS calls it a No-Entry Zone. Husqvarna’s EPOS app uses stay-out zones. The shape and the minimum size are in that model’s manual, not in one shared rule.
sources:
  - name: Navimow i-series user manual
    href: https://navimow-support.zendesk.com/hc/en-us/article_attachments/55977672431257
  - name: Navimow H-series user manual
    href: https://navimow-support.zendesk.com/hc/en-us/article_attachments/54940158900889
  - name: Navimow H, antenna and charging-station location
    href: https://navimow-support.zendesk.com/hc/en-us/articles/54623855002521--Navimow-H-How-to-find-an-ideal-location-to-install-the-charging-station-and-the-GNSS-antenna
  - name: Navimow i2 AWD user manual (Network RTK)
    href: https://segwaynavimow.zendesk.com/hc/en-us/article_attachments/55039632755097
  - name: Navimow X4 user manual
    href: https://navimow-support.zendesk.com/hc/en-us/article_attachments/55039876080025
  - name: Mammotion, how to install the RTK reference station
    href: https://support.mammotion.com/portal/en/kb/articles/how-to-install-rtk-reference-station
  - name: Mammotion, best place for the RTK reference station
    href: https://support.mammotion.com/portal/en/kb/articles/what-is-the-best-installation-place-for-rtk-reference-station
  - name: Mammotion, moving the RTK reference station
    href: https://support.mammotion.com/portal/en/kb/articles/what-will-happen-if-i-move-the-rtk-reference-station-to-another-position
  - name: Husqvarna EPOS RS5 reference-station operator’s manual
    href: https://www.husqvarna.com/hbd/tdrdownload/v2/pub000092932/doc000237294/OM/YvVOIMUSS6ng0Im1iAc1xeQbwGI
  - name: Husqvarna, EPOS via cloud or a reference station
    href: https://www.husqvarna.com/uk/support/install-virtual-boundaries-with-husqvarna-epos-two-installation-options-ka-70323/
  - name: Husqvarna, satellite and internet issues on EPOS
    href: https://www.husqvarna.com/au/support/why-does-automower-keep-stopping-epos-wire-free-signal-issues-ka-70353/
  - name: Husqvarna, planning a wire-free installation
    href: https://www.husqvarna.com/au/learn-and-discover/plan-wire-free-lawn-mower-installation/
  - name: ECOVACS GOAT A1600 RTK and A3000 RTK installation manual
    href: https://site-static.ecovacs.com/upload/global/file/product_manual_edit/2025/01/24/073909_6074$GOATA1600RTKA3000RTKInstallationManual.pdf
  - name: ECOVACS GOAT O1000 LiDAR PRO instruction manual
    href: https://site-static.ecovacs.com/upload/us/file/support/2026/02/12/012305_2508%24GOATO1000LiDARPROInstructionManual.pdf
  - name: Dreame A3 AWD product page
    href: https://yardcare.dreametech.com/products/a3-awd-robot-lawn-mower
  - name: Dreame A3 AWD setup walkthrough
    href: https://support.dreametech.com/hc/en-us/articles/15794098815759-Dreame-A3-AWD-Series-Follow-our-step-by-step-walkthrough-to-set-up-your-Robot-Lawn-Mower
  - name: Worx Landroid Vision owner’s manual
    href: https://www.worx.com/media/wysiwyg/pdp-pages/manuals/Landroid-Vision-Manual.pdf
---

Wire-free, on this site, means the mower is sold to hold a work area without a buried perimeter loop. The charging station is still part of the install. Whether a second piece of hardware — an RTK antenna or reference station — also goes in the yard depends on the model and, for some of them, on whether a network correction service is available.

The [wire-free catalog](/wire-free/) is the list of those machines. This page is the install, for the brands whose manuals were checked. Other brands in the catalog are not given numbers here.

## RTK antenna and reference station

An RTK mower compares satellites it sees with satellites a fixed base sees. The base has to have sky. The manuals do not use one clearance number.

**Navimow H and i, local antenna.** The H-series manual and the H install article say to stay more than 2 m from houses, trees, and walls, with at least 110° of sky unobstructed, antenna upright and not tilted. The charging station goes on flat, soft ground, level with the lawn, at least 10 cm clear behind it and 1 m in front, away from sprinklers and from equipment such as pumps and air conditioners. The i-series manual uses the same 2 m / 6.6 ft separation, and it says not to put the station or the antenna on a slope. If the yard cannot be open on every side, that manual says to keep the southern sky clear in the northern hemisphere, and the northern sky clear in the southern hemisphere. It also defines a co-visible satellite as one both the mower and the antenna can see, and it says accurate positioning needs at least five of those. The app’s Satellite Signal Analyzer is the check. A roof or wall mount is the Antenna Extension Kit when the ground spot fails. The H manual warns that a roof antenna needs lightning protection.

**Navimow Network RTK.** The i2 AWD manual and the X4 manual describe Network RTK as correction data over the mobile network, with no yard antenna. Where the service is supported, they say it turns on by itself and is free of charge. Where it is not supported, you install the local antenna. If coverage arrives later, the manuals say to switch from Local RTK to Network RTK under EFLS NRTK. The X4 manual adds that a Signal Enhancement Antenna, sold separately, does not replace that choice: it is a second local antenna, and moving that extra antenna does not require a new map. Moving the primary antenna does.

**Mammotion.** The install article says the RTK reference station has to be vertical, in the open, on flat ground or on a wall or roof with no roof or tree blocking the sky. It says not to put it at the corner of an L-shaped building, in a narrow gap between structures, or under a tree. For an O-shaped or U-shaped lawn, or for separate lawns, it recommends the wall or roof. The placement article adds a 45° clearance from the station to the top of a wall, roof, or tree, and at least 5 m from large glass walls or large metal surfaces. The same article says a tall tree with a wide crown is a reason to site the station using that clearance, not underneath the canopy.

**Husqvarna EPOS.** There are two published installs, and the height figures do not match across Husqvarna’s own pages. The RS5 reference-station operator’s manual says to fix the station to something that cannot move or rotate, not a flagpole, with the sky clear above a 10° elevation all the way around, at least 2.5 m / 8 ft up, and within 500 m / 1,640 ft of the mower when the line of sight is clear. The UK support page on cloud versus a reference station says at least 2 m / 6.5 ft, with a clear view of the sky. The Australian signal page says a minimum 135° sky view, at least 2 m / 6.5 ft, and less than 100 m / 330 ft to the mower. Use the manual for the station you bought when those pages disagree.

Husqvarna Cloud sends the correction over Wi-Fi or the mower’s mobile connection. The UK page says the mower will not operate if that internet connection is lost, and that the reference station does not need internet. The same page says some models use the camera when the satellite view is poor, and other NERA models can use a support wire. It also says a dealer install is required for the Aspire R6V, 308V, and 312V, and that other wire-free models can be self-installed or dealer-installed.

**ECOVACS GOAT RTK.** The A1600 RTK / A3000 RTK installation manual says to put the station on open, flat lawn with no slope or rock, with no objects within 2 m on the left, right, or front, and grass around the station no longer than 10 cm. The RTK base goes in an open area at least 2 m from buildings and trees. After power-on, a steady indicator means the spot is acceptable; a flashing indicator means move it. The power adapter is specified 30 cm above the ground.

## Vision and LiDAR, without a yard antenna

Some wire-free mowers in the catalog do not use a base station at all.

Dreame’s A3 AWD product page describes OmniSense 3D vision and states “No RTK.” The official setup walkthrough includes “Map Your Garden” and “Set No-Go Zone.” That page does not publish antenna clearances, because the product page says there is no RTK antenna to place. A lower everyday slope than the 80% maximum is not on that product page, so it is not added here. Slope figures that are published are in the [slopes guide](/guides/robot-mower-slopes/).

Worx Landroid Vision’s owner’s manual is a camera mower: it connects by Wi-Fi or Bluetooth, and the manual used here does not describe a yard RTK antenna. Install steps that are about the edge of a slope are in the slopes guide.

ECOVACS GOAT O1000 LiDAR PRO’s instruction manual tells you to take the LiDAR cover off before use and store the cover. Mapping starts from the charging station. The manual says not to draw the virtual boundary on a slope steeper than 17%. A No-Entry Zone is required for flowerbeds, trampolines, vegetable plots, raised roots, exposed wires, and slopes steeper than 45%. It recommends keeping that zone’s boundary 30 cm (11.8 in) from a pond or a cliff. The safety text also says a boundary can be a no-grass strip wider than 50 cm or a fence higher than 15 cm.

Navimow’s i-series and X4 manuals still use a camera on top of RTK. The camera is VisionFence: it can see objects and steer around them. An off-limit island (also called a BioLife island in the i-series manual) is the mapped shape for a flowerbed, a ditch, a pond, a pool, a sprinkler, roots, or a trampoline. A VisionFence-off zone does the opposite: it turns the obstacle camera off so the mower drives through a flat non-grass surface, such as a stone path, instead of treating it as something to avoid. The i-series manual says that zone can be resized, moved, or deleted in the app.

## After the map exists

Navimow’s H-series manual says that once the map is saved, moving the charging station or the GNSS antenna means creating a new map. The i-series manual says the same. The X4 manual limits that to the primary antenna.

Mammotion’s support page says the map is built from the real position of the RTK reference station. Move the station and the map is offset; delete it and map again.

Husqvarna’s winter storage guide says an EPOS reference station can stay outside. If it is stored and put back on the same mounting arm in the same place, the virtual boundaries remain. A different position means the boundaries are created again. The reinstall steps are in the [RTK guide](/guides/rtk-signal-problems/).

The Australian planning page lists yard shapes that block satellites even when the base is fine: a strip narrower than 4 m with tall objects on both sides, a tree crown within 4 m of the boundary, and an L-shaped building in the work area. Those are reasons for a stay-out zone, which Husqvarna’s signal page also names, not reasons to invent a larger antenna clearance than the manual prints.

## On this site

[Finder, half an acre, flat, wire-free](/finder/?acres=0.5&slope=flat&wire=1) is a starting search if the machine is not bought yet. [RTK only](/finder/?acres=0.5&slope=moderate&wire=1&nav=rtk) and [LiDAR only](/finder/?acres=0.5&slope=moderate&wire=1&nav=lidar) use the same lawn and a moderate slope. Listings for the manuals above include the [Navimow i105](/mowers/segway-navimow-i105/), [Navimow X430](/mowers/segway-navimow-x430/), [Automower 410 iQ](/mowers/husqvarna-automower-410-iq/), [Automower 435 iQ AWD](/mowers/husqvarna-automower-435-iq-awd/), [LUBA 3 AWD 1500](/mowers/mammotion-luba-3-awd-1500/), [GOAT O1000 LiDAR PRO](/mowers/ecovacs-goat-o1000-lidar-pro/), [GOAT A3000 LiDAR PRO](/mowers/ecovacs-goat-a3000-lidar-pro/), [Dreame A3 AWD 2000](/mowers/dreame-a3-awd-2000/), and [Landroid Vision Cloud WR310](/mowers/worx-landroid-vision-cloud-wr310/). Prices that have dropped on this site are on [deals](/deals/). The [yard guide](/best-robotic-lawn-mowers-2026/) is the coverage sort, not this install.
