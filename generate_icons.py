import os

# Original ORZ defs and seal graphic
ORZ_DEFS = """
    <filter id="rough-edges" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.5" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <path d="M 20,23 C 33,16 57,17 84,13 C 111,8 137,4 153,6 C 165,7 170,13 169,25 L 167,66 C 166,79 159,87 146,89 C 121,93 92,92 60,91 C 41,90 27,92 16,89 C 6,86 1,79 1,67 L 1,50 C 1,35 7,25 20,23 Z" id="seal-shape" />
    <filter id="stone-texture" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="11" result="noise" />
      <feColorMatrix in="noise" type="saturate" values="0" result="mono" />
      <feComponentTransfer in="mono" result="grain">
        <feFuncA type="table" tableValues="0 0.16" />
      </feComponentTransfer>
    </filter>
    <mask id="text-cutout-ancient">
      <use href="#seal-shape" fill="white" />
      <path d="M37.81 80.31Q30.44 80.31 24.50 77Q18.56 73.69 15.25 67.75Q11.94 61.81 11.94 54.19L11.94 54.19Q11.94 41.69 21.13 35.56Q30.31 29.44 43.69 29.44L43.69 29.44Q49.81 29.44 55.13 32.44Q60.44 35.44 63.69 41.06Q66.94 46.69 66.94 54.06L66.94 54.06Q66.94 62.06 62.81 68Q58.69 73.94 52 77.13Q45.31 80.31 37.81 80.31L37.81 80.31ZM36.44 73.19Q48.06 73.19 54.06 67.94Q60.06 62.69 60.06 52.56L60.06 52.56Q60.06 45.69 55.38 40.69Q50.69 35.69 42.31 35.69L42.31 35.69Q36.69 35.69 30.94 37.81Q25.19 39.94 21.44 44.19Q17.69 48.44 17.69 54.44L17.69 54.44Q17.69 59.44 20.19 63.75Q22.69 68.06 27 70.63Q31.31 73.19 36.44 73.19L36.44 73.19ZM87.94 80.19Q82.81 70.19 79.88 56.69Q76.94 43.19 76.94 33.31L76.94 33.31Q76.94 29.44 78.69 28.31L78.69 28.31Q79.69 27.69 80.19 27.69L80.19 27.69Q81.06 27.69 81.50 29.06Q81.94 30.44 82.44 34.06L82.44 34.06L83.06 38.56Q84.44 31.81 88.38 27.88Q92.31 23.94 98.06 23.94L98.06 23.94Q104.44 23.94 107.56 26.38Q110.69 28.81 110.69 34.44L110.69 34.44Q104.44 31.44 99.31 31.44L99.31 31.44Q94.44 31.44 90.94 34.06Q87.44 36.69 86.06 41.81L86.06 41.81Q84.94 45.31 84.94 48.44L84.94 48.44Q84.94 51.81 85.88 54.75Q86.81 57.69 88.81 61.94L88.81 61.94Q90.69 66.31 91.75 69.44Q92.81 72.56 92.94 76.19L92.94 76.19Q92.94 78.31 91.44 79.25Q89.94 80.19 87.94 80.19L87.94 80.19ZM160.56 66.19Q163.06 68.06 163.06 70.19L163.06 70.19Q163.06 73.56 157.31 75.81Q151.56 78.06 144.31 79.13Q137.06 80.19 132.81 80.19L132.81 80.19Q128.06 80.19 123.75 78.63Q119.44 77.06 119.44 73.19L119.44 73.19Q119.44 69.44 123.63 63.44Q127.81 57.44 133.69 51.19L133.69 51.19L117.56 51.19Q116.31 51.19 116.31 48.94L116.31 48.94Q116.31 47.19 116.69 46.50Q117.06 45.81 117.69 45.69Q118.31 45.56 120.06 45.56L120.06 45.56L139.31 45.56Q143.94 39.69 146.38 35.50Q148.81 31.31 148.81 27.69L148.81 27.69Q148.81 24.06 146.31 21.19L146.31 21.19Q142.44 20.44 138.81 20.44L138.81 20.44Q131.94 20.44 127.19 22.75Q122.44 25.06 121.94 28.81L121.94 28.81Q119.06 28.81 118.13 27.81Q117.19 26.81 117.19 24.44L117.19 24.44Q117.19 21.94 119.75 19.63Q122.31 17.31 126.94 15.88Q131.56 14.44 137.31 14.44L137.31 14.44Q142.06 14.44 147.31 15.56L147.31 15.56Q150.56 16.19 152.81 19.69Q155.06 23.19 155.06 27.44L155.06 27.44Q155.06 31.19 152.75 35.31Q150.44 39.44 145.94 45.56L145.94 45.56L152.06 45.56Q156.81 45.56 158.38 46.06Q159.94 46.56 159.94 48.06L159.94 48.06Q159.94 49.31 159.13 50.19Q158.31 51.06 157.44 51.06L157.44 51.06L140.19 51.06Q134.06 57.94 130.81 63.25Q127.56 68.56 128.19 70.81L128.19 70.81Q128.69 73.19 135.94 74.06L135.94 74.06Q144.06 74.06 149.69 72.13Q155.31 70.19 160.56 66.19L160.56 66.19Z" fill="black" stroke="black" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" />
    </mask>
"""

ORZ_GRAPHIC = """
  <g filter="url(#rough-edges)">
    <use href="#seal-shape" fill="#96d969" mask="url(#text-cutout-ancient)" />
    <use href="#seal-shape" fill="#6ea84d" opacity="0.28" filter="url(#stone-texture)" mask="url(#text-cutout-ancient)" />
    <use href="#seal-shape" fill="none" stroke="#c8f7a5" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" stroke-opacity="0.42" mask="url(#text-cutout-ancient)" />
    <use href="#seal-shape" fill="none" stroke="#5f8f44" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" stroke-opacity="0.35" mask="url(#text-cutout-ancient)" />
  </g>
"""

def save_svg(filename, inner_content):
    content = f'''<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg width="256" height="256" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
  <defs>
{ORZ_DEFS}
  </defs>
{inner_content}
</svg>
'''
    with open(filename, 'w') as f:
        f.write(content)

# Design 1: Modern Dark Theme Chart with ORZ Seal
design1 = f'''
  <rect width="256" height="256" rx="40" fill="#1e1e2e" />
  <!-- Grid -->
  <path d="M 40 60 L 220 60 M 40 100 L 220 100 M 40 140 L 220 140 M 40 180 L 220 180" stroke="#313244" stroke-width="2" />
  <path d="M 80 40 L 80 200 M 120 40 L 120 200 M 160 40 L 160 200 M 200 40 L 200 200" stroke="#313244" stroke-width="2" />
  
  <!-- Axes -->
  <path d="M 40 40 L 40 200 L 220 200" fill="none" stroke="#a6adc8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  
  <!-- Area chart background -->
  <path d="M 40 200 L 80 140 L 120 160 L 170 80 L 220 100 L 220 200 Z" fill="#89b4fa" opacity="0.2" />
  
  <!-- Line chart -->
  <path d="M 40 200 L 80 140 L 120 160 L 170 80 L 220 100" fill="none" stroke="#89b4fa" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
  
  <!-- ORZ Seal scaled and placed at the last data point -->
  <g transform="translate(140, 20) scale(0.6)">
    {ORZ_GRAPHIC}
  </g>
  <!-- Data point markers -->
  <circle cx="80" cy="140" r="6" fill="#f38ba8" stroke="#1e1e2e" stroke-width="3" />
  <circle cx="120" cy="160" r="6" fill="#f38ba8" stroke="#1e1e2e" stroke-width="3" />
  <circle cx="170" cy="80" r="6" fill="#f38ba8" stroke="#1e1e2e" stroke-width="3" />
'''

# Design 2: Focus on plotting the seal. The seal IS the chart.
design2 = f'''
  <rect width="256" height="256" rx="50" fill="#ffffff" />
  
  <!-- Axes and Grid -->
  <path d="M 30 200 L 230 200" stroke="#e0e0e0" stroke-width="3" stroke-linecap="round" />
  <path d="M 50 30 L 50 220" stroke="#e0e0e0" stroke-width="3" stroke-linecap="round" />
  
  <!-- A colorful gradient area -->
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#96d969;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#4bb8c5;stop-opacity:1" />
    </linearGradient>
  </defs>

  <!-- Spline curve -->
  <path d="M 50 180 C 100 180, 120 80, 180 60" fill="none" stroke="url(#grad1)" stroke-width="8" stroke-linecap="round" />
  
  <!-- Bar chart bars to build volume -->
  <rect x="70" y="150" width="20" height="50" rx="4" fill="#f0f0f0" />
  <rect x="110" y="100" width="20" height="100" rx="4" fill="#e8e8e8" />
  <rect x="150" y="130" width="20" height="70" rx="4" fill="#f0f0f0" />

  <!-- The Seal large and prominent in the center right -->
  <g transform="translate(60, 100) scale(0.9)">
    {ORZ_GRAPHIC}
  </g>
'''

# Design 3: Scientific/Paper Aesthetic
design3 = f'''
  <rect width="256" height="256" fill="#fcfcfc" />
  <rect x="10" y="10" width="236" height="236" fill="none" stroke="#222" stroke-width="4" />
  
  <!-- Scientific Grid lines -->
  <pattern id="smallGrid" width="10" height="10" patternUnits="userSpaceOnUse">
    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#e6e6e6" stroke-width="1"/>
  </pattern>
  <rect x="20" y="20" width="216" height="216" fill="url(#smallGrid)" />
  <rect x="20" y="20" width="216" height="216" fill="none" stroke="#000" stroke-width="2" />
  
  <!-- Sine wave-like scientific plot -->
  <path d="M 20 128 Q 74 20, 128 128 T 236 128" fill="none" stroke="#d63031" stroke-width="4" />
  <path d="M 20 128 Q 74 236, 128 128 T 236 128" fill="none" stroke="#0984e3" stroke-width="4" stroke-dasharray="8 4" />
  
  <!-- A bounding box or confidence interval -->
  <rect x="130" y="30" width="90" height="60" fill="#fff" stroke="#000" stroke-width="2" />

  <!-- ORZ Seal placed inside the chart legend/box area -->
  <g transform="translate(136, 32) scale(0.45)">
    {ORZ_GRAPHIC}
  </g>
'''

save_svg('assets/icon-dark-theme.svg', design1)
save_svg('assets/icon-clean-curve.svg', design2)
save_svg('assets/icon-scientific.svg', design3)

print("Icons generated successfully in assets/ directory.")
