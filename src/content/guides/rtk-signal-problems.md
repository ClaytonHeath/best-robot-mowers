---
title: RTK and positioning problems
description: Trees, buildings, a moved base, and network RTK. What the manuals say when a robot mower loses its position.
slug: rtk-signal-problems
updated: 2026-12-08
status: published
order: 4
faqs:
  - question: Will trees always stop an RTK mower?
    answer: >-
      The manuals treat dense cover as a cause of a weak fix, not as an automatic failure of every model. Husqvarna’s signal page names tall buildings and tree crowns wider than 4 m, and it says a temporary loss can clear on its own. Navimow’s manuals say the antenna needs open sky, more than 110° on the H-series, and at least five satellites that the mower and the antenna can both see. Mammotion says not to put the reference station under a tree.
  - question: Do I keep the map if I move the base?
    answer: >-
      Not if the primary antenna or reference station is in a new place. Navimow’s H, i, and X4 manuals say a moved primary antenna means a new map. The X4 manual says moving the extra Signal Enhancement Antenna does not. Mammotion says to delete the map and draw it again. Husqvarna says a reference station returned to its original position keeps the virtual boundaries, and a new position means creating them again.
  - question: What is network RTK?
    answer: >-
      It is correction data from a service over the mobile network, instead of from an antenna in the yard. Navimow’s i2 AWD and X4 manuals say the service is free where it is supported, turns on by itself, and is simply unavailable where it is not supported. Husqvarna’s equivalent is EPOS via Husqvarna Cloud, which needs internet across the work area and stops the mower if that connection drops.
sources:
  - name: Husqvarna, satellite and internet issues on EPOS
    href: https://www.husqvarna.com/au/support/why-does-automower-keep-stopping-epos-wire-free-signal-issues-ka-70353/
  - name: Husqvarna, EPOS via cloud or a reference station
    href: https://www.husqvarna.com/uk/support/install-virtual-boundaries-with-husqvarna-epos-two-installation-options-ka-70323/
  - name: Husqvarna, reinstalling EPOS or the reference station
    href: https://www.husqvarna.com/uk/support/when-and-how-to-reinstall-epos-or-the-reference-station-in-an-automower-wire-free-installation-ka-70363/
  - name: Husqvarna, planning a wire-free installation
    href: https://www.husqvarna.com/au/learn-and-discover/plan-wire-free-lawn-mower-installation/
  - name: Husqvarna, winter storage (reference station position)
    href: https://www.husqvarna.com/uk/support/complete-winter-storage-guide-for-your-automower-robotic-lawn-mower-ka-70051/
  - name: Husqvarna EPOS RS5 reference-station operator’s manual
    href: https://www.husqvarna.com/hbd/tdrdownload/v2/pub000092932/doc000237294/OM/YvVOIMUSS6ng0Im1iAc1xeQbwGI
  - name: Navimow i-series user manual
    href: https://navimow-support.zendesk.com/hc/en-us/article_attachments/55977672431257
  - name: Navimow H-series user manual
    href: https://navimow-support.zendesk.com/hc/en-us/article_attachments/54940158900889
  - name: Navimow X4 user manual
    href: https://navimow-support.zendesk.com/hc/en-us/article_attachments/55039876080025
  - name: Navimow i2 AWD user manual
    href: https://segwaynavimow.zendesk.com/hc/en-us/article_attachments/55039632755097
  - name: Mammotion, how to install the RTK reference station
    href: https://support.mammotion.com/portal/en/kb/articles/how-to-install-rtk-reference-station
  - name: Mammotion, best place for the RTK reference station
    href: https://support.mammotion.com/portal/en/kb/articles/what-is-the-best-installation-place-for-rtk-reference-station
  - name: Mammotion, moving the RTK reference station
    href: https://support.mammotion.com/portal/en/kb/articles/what-will-happen-if-i-move-the-rtk-reference-station-to-another-position
  - name: ECOVACS GOAT A1600 RTK and A3000 RTK installation manual
    href: https://site-static.ecovacs.com/upload/global/file/product_manual_edit/2025/01/24/073909_6074$GOATA1600RTKA3000RTKInstallationManual.pdf
  - name: Dreame A3 AWD product page
    href: https://yardcare.dreametech.com/products/a3-awd-robot-lawn-mower
  - name: Mammotion LUBA series comparison
    href: https://us.mammotion.com/collections/luba-robot-lawn-mower
---

A lost fix is a positioning problem. The manuals separate a weak sky, a badly placed base, a base that was moved, and a network correction that the yard cannot receive. They do not describe one reset that covers all four.

Placement rules for a first install are in the [setup guide](/guides/setting-up-a-wire-free-robot-mower/). This page is what those same sources say after the mower is already missing position.

## Trees, buildings, and a weak sky

**Husqvarna.** The signal page says standard GPS is only good to a few metres, which is why EPOS adds a correction. A “No accurate position from satellites” or “Searching for satellites” message can be temporary. The page says the mower resumes when the signals improve. If it does not, look for a blocked sky: tall buildings, or dense trees with a crown wider than 4 m. The planning page adds strips narrower than 4 m with tall objects on both sides, a tree crown within 4 m of the boundary, and an L-shaped building in the work area.

The published responses on that signal page are stay-out zones around the weak patch, and, on specific models, a support-wire loop. Models with the camera use it as backup navigation. The page does not say the camera replaces the correction everywhere.

The reference station has its own sky. If the mower’s message persists, the same page says to check that the station has a clear view and is installed as specified. The height and distance figures disagree between the RS5 operator’s manual (at least 2.5 m, sky above 10° elevation, 500 m clear line of sight) and the support pages (about 2 m, and on the Australian page a 135° sky view and less than 100 m). Check the station you own against its manual. The RS5 manual also says the station must not move or rotate, and not to mount it on a flagpole, because movement corrupts the correction.

**Navimow.** The i-series manual says the antenna and the mower need shared satellites. Fewer than five co-visible satellites means the charging station or the antenna should move, then the Satellite Signal Analyzer should be run again. The analyzer is under Settings, MOWER, Maintenance & Tools. The H-series manual says a poor signal is a reason to relocate the antenna into the open, or onto a wall or roof with the extension kit, still with more than 110° of clear sky and more than 2 m from houses, trees, and walls. A solid blue light on the H charging station is the strong-signal indication in that manual. The i-series manual says to power the mower on off the station and wait until the station light is blue, about five minutes; if it never turns blue, move the antenna.

The i-series manual also says a charging station with a weak GPS view can stop the mower from leaving to work, even when the antenna itself is fine, because the two have to see enough of the same satellites.

**Mammotion.** The install article says the station reports satellite count and signal strength in the app, and that firmware for the station is updated there. The placement rules that prevent a weak station are the same as for a new install: vertical, not under a tree, not in an L-shaped corner or a narrow slot, 45° of clearance to the top of a wall or tree, and at least 5 m from large glass or large metal. This page does not add a distance the mower can travel on vision alone after RTK drops. That distance was not on Mammotion’s support pages used here.

**ECOVACS RTK.** The A1600 RTK / A3000 RTK installation manual says a steady indicator on the RTK base means the location is usable, and a flashing indicator means move the base until it is steady.

**Machines that are not waiting on a yard antenna.** Dreame’s A3 AWD product page says the mower uses 3D vision and no RTK. A weak-RTK procedure does not apply to it. A LiDAR GOAT is covered by its own manual, not by the RTK indicator test above.

## Moving the base

This is the usual reason a map that worked last month is wrong this month.

Navimow’s H-series and i-series manuals say that after the map is saved, a change in the charging station or the GNSS antenna means a new map. The X4 manual says that about the primary antenna only. Relocating the Signal Enhancement Antenna does not require a new map. In the X4 winter steps, a charging station that is not put back where it was is updated under Home, Settings, Maintenance & Tools, Relocate charging station. The i-series winter steps say the station should be within 5 cm of last year’s position. Those two Navimow pages are not the same instruction.

Mammotion’s support page says the whole map is based on the real position of the RTK reference station. Move it and the map is offset. Delete the map and create it again. The winter article is the exception that proves the point: a station that is covered and left in place does not need a new map; a ground station that is removed because the temperature is below −20°C does, and the article says to delete the map before you take it in.

Husqvarna’s reinstall article says a reference station moved for a poor signal, or a house move, is a new EPOS installation in the Automower Connect app: Map, Reference Station, Reinstall, or More, Settings, EPOS Technology, Reinstall EPOS. Choose a new installation, then define work areas, stay-out zones, and transport paths again. You need a Bluetooth connection to the mower before you start. The winter guide says the opposite case: the station back on the original mount, in the original place, keeps the virtual boundaries. Switching between a reference station and Husqvarna Cloud is the same reinstall flow, on models and in markets where Cloud is offered.

## Network RTK

**Navimow.** The i2 AWD manual and the X4 manual call Network RTK the recommended mode. Correction comes through the mobile network. Where the service is supported, it activates on its own, costs nothing, and needs no antenna. Where it is not supported, it does not activate, and the local antenna is the install. The manuals say support can show up later, and the switch is Home, Settings, Advanced features, EFLS NRTK, Positioning mode, from Local RTK to Network RTK. A yard with no mobile coverage cannot use this mode. The manuals do not publish a list of regions on the pages cited here, so this page does not invent one.

The X4 manual describes EFLS 3.0 as cameras plus Network RTK. That is a positioning description, not a claim that the cameras keep cutting through a dead mobile signal. The manual still says to install a local antenna when Network RTK is not available.

**Husqvarna Cloud.** The UK page says the correction arrives over home Wi-Fi or the mower’s mobile connection, depending on the model, and that the internet has to hold across the whole work area. Lose it and the mower does not operate. A reference station is the install when that coverage is not there. The page says Cloud can be the better fit when you want to avoid a station, and the station can be the better fit when the lawn has no stable Wi-Fi or mobile signal, or when you want the accuracy the page associates with EdgeCut models. Dealer installation is required for the Aspire R6V, 308V, and 312V. Other wire-free models, the page says, can be installed by the owner or a dealer.

**Mammotion.** The LUBA series page names NetRTK, together with LiDAR and vision, on the LUBA 3 row of its comparison table. The support articles used here are written for a physical RTK reference station, and they do not publish a separate NetRTK troubleshooting procedure. This page does not write one.

## On this site

[Finder, half an acre, moderate slope, wire-free, RTK](/finder/?acres=0.5&slope=moderate&wire=1&nav=rtk) lists published RTK machines for that lawn. [LiDAR](/finder/?acres=0.5&slope=moderate&wire=1&nav=lidar) is the other navigation filter. The [wire-free hub](/wire-free/) is the full set. Listings tied to the manuals above include the [Navimow i105](/mowers/segway-navimow-i105/), [Navimow i210 AWD](/mowers/segway-navimow-i210-awd/), [Navimow X390](/mowers/segway-navimow-x390/), [Navimow X430](/mowers/segway-navimow-x430/), [Automower 410 iQ](/mowers/husqvarna-automower-410-iq/), [Automower 440 iQ](/mowers/husqvarna-automower-440-iq/), [LUBA 3 AWD 5000](/mowers/mammotion-luba-3-awd-5000/), [GOAT O1000 RTK](/mowers/ecovacs-goat-o1000-rtk/), and [Dreame A3 AWD 2000](/mowers/dreame-a3-awd-2000/). Price gaps are on [deals](/deals/). The X4 manual’s 84% slope is for the X4, including the X430. It is not applied to the X390 on this page. Slope limits are in the [slopes guide](/guides/robot-mower-slopes/).
