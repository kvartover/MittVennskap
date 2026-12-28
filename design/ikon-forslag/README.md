# Ikonforslag

Valgt foreløpig: form 4 (lengst V-arm), farge 1 (offwhite #F7F5F1 på lavendel #6E5F94).

- pen4.png – fire tidlige former (X1–X4)
- farger1.png / farger2.png – form 1 og 2 i seks farger
- arm3.png – form 2 med stadig lengre V-arm (nr. 1–4)
- farger3.png / farger4.png – nr. 3 og 4 i seks farger

Fargerekkefølge: offwhite på lavendel, lavendel på offwhite, lavendel på lys lavendel,
mørk lilla på mellomlavendel, mellomlavendel på mørk lilla, lys lavendel på nesten svart.

Lage ikonet på nytt (macOS):

    swiftc -O pen.swift -o pen
    ./pen icon.png 1024 6E5F94 F7F5F1 0.09 0.6 1530 150 1.06 0.65

Argumenter: ut-fil, størrelse, bakgrunn ("none" = gjennomsiktig), strekfarge, strektykkelse,
andel av ikonet, spissens høyde, glipp, bredde, kutt av høyre bue (1 = form 2, 0.75 = nr. 3, 0.65 = nr. 4).
