/* ==========================================================================
   TWMI-Bench — representative example instances

   Data transcribed from the paper's appendix. Ids are the release ids of the
   Hugging Face dataset; image folders keep the evaluation-time names. Image paths are relative to the
   page root. The gallery renderer at the bottom of this file fills in the
   #gallery-* elements.
   ========================================================================== */

const TWMI_EXAMPLES = [
  /* ------------------------------------------------------------ Focusing */
  {
    category: 'Focusing',
    id: 'twmi_focusing_0104',
    dependency: 'Strong',
    difficulty: 'Easy',
    images: [
      { src: 'assets/examples/focusing_0036/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/focusing_0036/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'These are two spatially overlapping images. Which option is closest to the ratio of the overlapping area to the area of either image? &nbsp;A. 75% &nbsp;B. 79% &nbsp;C. 83% &nbsp;D. 86%',
    answer: 'B',
    trace: [
      ['multi_phase_correlate', 'estimate the global translation between the slightly offset aerial views.'],
      ['translate', 'align one image to the coordinate system of the other so that buildings, roads and parking spaces coincide.'],
      ['multi_absdiff', 'difference the registered images, turning overlap estimation into an area comparison between low- and high-response pixels.']
    ],
    note: 'The three operations have a fixed order: estimate the shift, align the images, then compute their difference. A grid is unnecessary. If brightness drift leaves extensive false differences, threshold the difference image and use component statistics to quantify the bright and dark areas more precisely.'
  },
  {
    category: 'Focusing',
    id: 'twmi_focusing_0079',
    dependency: 'Strong',
    difficulty: 'Medium',
    images: [
      { src: 'assets/examples/focusing_0137/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/focusing_0137/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'These are two temporally consecutive images. Compared with Image 1, how many cars have newly entered the frame on the main road in Image 2?',
    answer: '4',
    trace: [
      ['multi_absdiff', 'compute the absolute difference between the aligned consecutive frames to highlight regions where vehicle positions have changed.'],
      ['crop', 'crop high-response regions near the entrances to the main road and inspect them against the original images to identify vehicles present in Image 2 but absent from Image 1.']
    ],
    note: 'The two operations should be performed in order. After cropping, visual verification against the original images is still required. <code>crop</code> may be replaced with <code>zoom_in</code>.'
  },

  /* ---------------------------------------------------- Anti-Interference */
  {
    category: 'Anti-Interference',
    id: 'twmi_anti_interference_0074',
    dependency: 'Strong',
    difficulty: 'Easy',
    images: [
      { src: 'assets/examples/anti_interference_0062/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/anti_interference_0062/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'These are two temporally consecutive images taken at the same location. What color is the vehicle that newly entered the frame?',
    answer: 'white',
    trace: [
      ['convertscaleabs', 'use consistent parameters to adjust the brightness and contrast of both images so that vehicle contours and body colors are clearer under haze.'],
      ['multi_absdiff', 'difference the processed consecutive frames to localize the vehicle region newly appearing in Image 2.'],
      ['zoom_in', 'enlarge the localized vehicle region to identify its body color.']
    ],
    note: 'The three operations should be performed in order. After zooming in, visual verification against the original Image 2 is still required. <code>zoom_in</code> may be replaced with <code>crop</code>.'
  },
  {
    category: 'Anti-Interference',
    id: 'twmi_anti_interference_0121',
    dependency: 'Weak',
    difficulty: 'Hard',
    images: [
      { src: 'assets/examples/anti_interference_0136/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/anti_interference_0136/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'Which of the following options is absent from both images? &nbsp;A. Pedestrian &nbsp;B. Arrow on the wall &nbsp;C. Wires &nbsp;D. Graffiti',
    answer: 'B',
    trace: [
      ['convertscaleabs', 'adjust the brightness and contrast of each image so that candidate objects in dark regions become clearer.'],
      ['zoom_in', 'enlarge the likely location of each candidate so that its outline can be identified reliably.']
    ],
    note: 'Within each image, the two operations are recommended to be performed in order. The two images can be processed independently and in either order. <code>zoom_in</code> may be replaced with <code>crop</code>.'
  },

  /* ------------------------------------------------------------ Counting */
  {
    category: 'Counting',
    id: 'twmi_counting_0004',
    dependency: 'Weak',
    difficulty: 'Hard',
    images: [
      { src: 'assets/examples/counting_0004/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/counting_0004/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'Let <i>x</i> be the actual number shown in the first color blindness test image, and let <i>q</i> be the number of circles that form the visible number in the second color blindness test image. What is <i>x</i> + <i>q</i>?',
    answer: '152',
    trace: [
      ['inrange_color', 'use an HSV range to isolate the target-color circles that form the number in Image 2.'],
      ['distance_transform', 'construct a distance field whose maxima lie near the circle centers.'],
      ['peak_local_max', 'detect one seed near each circle center.'],
      ['watershed', 'segment touching circles from the detected seeds and count the resulting instances.']
    ],
    note: 'Only Image 2 requires instance counting; the value in Image 1 can be read directly. The four operations have a fixed order. The HSV range should match the target color, and <code>min_distance</code> should approximate the minimum circle radius.'
  },
  {
    category: 'Counting',
    id: 'twmi_counting_0299',
    dependency: 'Weak',
    difficulty: 'Medium',
    images: [
      { src: 'assets/examples/counting_0340/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/counting_0340/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'Observe these two groups of images. What is the sum of the numbers of rice grains in the two images?',
    answer: '71',
    trace: [
      ['inrange_color', 'threshold high-brightness white pixels to separate the rice grains from the dark tablecloth in each image.'],
      ['morphology', 'apply opening when necessary to separate grains that remain connected in the mask.'],
      ['connected_components_with_stats', 'count the grain components in both masks and sum the two counts.']
    ],
    note: 'The two images are independent and may be processed in either order.'
  },

  /* ------------------------------------------------------- Shape & Color */
  {
    category: 'Shape & Color',
    id: 'twmi_shape_color_0133',
    dependency: 'Strong',
    difficulty: 'Medium',
    images: [
      { src: 'assets/examples/shape_color_0121/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/shape_color_0121/orig_1.jpg', label: 'Image 2' },
      { src: 'assets/examples/shape_color_0121/orig_2.jpg', label: 'Image 3' },
      { src: 'assets/examples/shape_color_0121/orig_3.jpg', label: 'Image 4' }
    ],
    question: 'Please identify which of the following options shows the missing part in Image 1? &nbsp;A. Image 2 &nbsp;B. Image 3 &nbsp;C. Image 4',
    answer: 'C',
    trace: [
      ['multi_find_homography', 'align Image 2 with the missing region in Image 1 and inspect boundary agreement.'],
      ['multi_find_homography', 'repeat the alignment for Image 3.'],
      ['multi_find_homography', 'repeat the alignment for Image 4.']
    ],
    note: 'The three candidate alignments may be evaluated in any order. A more explicit localization chain can extract the Image 1 silhouette, invert it to obtain the missing-region mask, extract each candidate mask, localize it by template matching, and finally align it by homography. The best boundary and shape overlap determines the answer.'
  },
  {
    category: 'Shape & Color',
    id: 'twmi_shape_color_0038',
    dependency: 'Strong',
    difficulty: 'Medium',
    images: [
      { src: 'assets/examples/shape_color_0038/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/shape_color_0038/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'Find the grid cells where Image 1 and Image 2 differ. For each grid cell, answer with only two numbers: the row number and the column number (indexing starts from 1), separated by a comma. Separate multiple grid cells with semicolons.',
    answer: '3,3; 3,4; 4,2; 4,3; 4,4',
    trace: [
      ['multi_absdiff', 'difference Images 1 and 2 to expose every grid cell whose contents changed.']
    ],
    note: 'Direct differencing is sufficient. An optional grid overlay can make the row and column indices easier to read.'
  },

  /* --------------------------------------------------------------- Chart */
  {
    category: 'Chart',
    id: 'twmi_chart_0026',
    dependency: 'Weak',
    difficulty: 'Medium',
    images: [
      { src: 'assets/examples/chart_0027/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/chart_0027/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'What is the total number of intersections between polylines and straight lines in the two images?',
    answer: '25',
    trace: [
      ['zoom_in', 'enlarge the effective plotting region in each image so all intersections are visually resolvable.'],
      ['inrange_color', 'separate the high-saturation colored polylines from the dark-blue straight lines and the white background in each image.']
    ],
    note: 'After color separation, trace the cyan polyline and the dark-blue straight line in each of the two original images and verify the intersections one by one. Optionally, <code>morphology</code> can clean and moderately dilate the two color masks before <code>multi_bitwise</code> generates candidate intersection regions; <code>multi_addweighted</code> can also overlay these candidates on the original image. <code>connected_components_with_stats</code> can provide a preliminary count of the candidate regions, but visual inspection is still required.'
  },
  {
    category: 'Chart',
    id: 'twmi_chart_0041',
    dependency: 'Weak',
    difficulty: 'Medium',
    images: [
      { src: 'assets/examples/chart_0042/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/chart_0042/orig_1.jpg', label: 'Image 2' },
      { src: 'assets/examples/chart_0042/orig_2.jpg', label: 'Image 3' }
    ],
    question: 'How many shapes representing self-reported data across all images have an overweight or obese population between 40% and 60% (exclusive)?',
    answer: '42',
    trace: [
      ['crop', 'retain the plotting band containing the 40–60% interval and complete markers near both boundary lines in each image.'],
      ['inrange_color', 'extract the navy-colored markers from each crop, producing a binary mask that contains both circles and diamonds.'],
      ['approx_poly', 'approximate the marker contours as polygons, identify the self-reported diamonds from their vertex counts and contour geometry, and count those whose centers lie strictly inside the target interval.']
    ],
    note: 'The three images can be processed independently and in any order; however, within each image, the recommended order is <code>crop</code> → <code>inrange_color</code> → <code>approx_poly</code>, and <code>approx_poly</code> must be applied after the color mask has been generated. Because circles and diamonds use the same color, color segmentation only removes the background; self-reported markers must still be identified from polygon geometry. Optionally, <code>morphology</code> can be used to clean the mask.'
  },

  /* ----------------------------------------------------------------- OCR */
  {
    category: 'OCR',
    id: 'twmi_ocr_0083',
    dependency: 'Weak',
    difficulty: 'Hard',
    images: [
      { src: 'assets/examples/ocr_0087/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/ocr_0087/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'What are the texts in the image? Enclose the text of each image in double quotes, separated by commas.',
    answer: '“Gifts of candlesticks and”, “where my mother settled , and eventually died in 1926”',
    trace: [
      ['convertscaleabs (Image 1)', 'brighten the dark region and recover text gradation.'],
      ['autocontrast (Image 1)', 'increase text–background contrast.'],
      ['threshold (Image 1)', 'separate the text from the dark field.'],
      ['rotate (Image 2)', 'correct the text direction.'],
      ['flip (Image 2)', 'correct the text orientation.'],
      ['convertscaleabs (Image 2)', 'brighten the corrected image.'],
      ['autocontrast (Image 2)', 'enhance text contrast.'],
      ['threshold (Image 2)', 'separate the recovered text.']
    ],
    note: 'The two images may be processed in either order. For Image 2, geometric correction should precede low-light enhancement. A histogram can optionally guide the brightness adjustment.'
  },
  {
    category: 'OCR',
    id: 'twmi_ocr_0031',
    dependency: 'Weak',
    difficulty: 'Easy',
    images: [
      { src: 'assets/examples/ocr_0033/orig_8.jpg', label: 'Image 9' },
      { src: 'assets/examples/ocr_0033/orig_9.jpg', label: 'Image 10' },
      { src: 'assets/examples/ocr_0033/orig_10.jpg', label: 'Image 11' }
    ],
    question: 'Name the list of service specification that comes under test management?',
    answer: 'Mercury Interactive functional testing; Mercury Interactive Installation Testing; Mercury Interactive load/stress/volume testing; Mercury Interactive security and access control testing; oracle microsoft sql server mssql; usability testing (508 testing)',
    trace: [
      ['convertscaleabs', 'substantially brighten Image 11 to recover the Test Management table and list.'],
      ['histogram', 'inspect the shadowed text region in Image 11 to guide local enhancement.'],
      ['zoom_in', 'enlarge the service-specification table region in Image 11.'],
      ['sharpen', 'strengthen the small text and table lines.'],
      ['threshold', 'binarize the enhanced region to support text extraction.']
    ],
    note: 'Images 1–8 of this instance are omitted here. No geometric transformation is required, and autocontrast may replace histogram inspection. Apply thresholding only after enhancement and enlargement so faint text is not lost; contrast adjustment can also mitigate the local shadow.'
  },

  /* ---------------------------------------------------- Template Search */
  {
    category: 'Template Search',
    id: 'twmi_template_search_0071',
    dependency: 'Strong',
    difficulty: 'Hard',
    images: [
      { src: 'assets/examples/search_0049/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/search_0049/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'Find the row and column of Image 2 in Image 1, only answer with two numbers (starting from index 1), separated by a comma.',
    answer: '5,17',
    trace: [
      ['colorspace_gray', 'convert Images 1 and 2 to a common grayscale representation.'],
      ['multi_template_match', 'locate Image 2 in the normalized grid and convert the matched cell to a 1-indexed row and column.']
    ],
    note: 'Convert both images to grayscale before template matching. Derive the 1-indexed row and column from the matched box’s top-left coordinate and the grid-cell dimensions.'
  },
  {
    category: 'Template Search',
    id: 'twmi_template_search_0012',
    dependency: 'Strong',
    difficulty: 'Easy',
    images: [
      { src: 'assets/examples/search_0069/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/search_0069/orig_1.jpg', label: 'Image 2' }
    ],
    question: 'Find the row of Image 2 in Image 1, only answer with one number (starting from index 1).',
    answer: '8',
    trace: [
      ['flip', 'horizontally flip Image 1 to restore its normal orientation.'],
      ['multi_template_match', 'locate Image 2 in the corrected grid and convert the match position to a 1-indexed row.']
    ],
    note: 'Normalize orientation before template matching. Flipping Image 2 instead is equivalent, provided both inputs share the same orientation before matching.'
  },

  /* -------------------------------------------------------- Math & Logic */
  {
    category: 'Math & Logic',
    id: 'twmi_math_logic_0212',
    dependency: 'Strong',
    difficulty: 'Easy',
    images: [
      { src: 'assets/examples/logic_0199/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/logic_0199/orig_1.jpg', label: 'Image 2' },
      { src: 'assets/examples/logic_0199/orig_2.jpg', label: 'Image 3' }
    ],
    question: 'Does the unique route from Image 1’s marker (the red dot) to Image 2’s marker (the blue dot) pass through Image 3’s marker (the green dot)? Answer Yes or No.',
    answer: 'Yes',
    trace: [
      ['threshold', 'segment the black walls from the light passages in Image 1 to recover the square-maze structure.'],
      ['multi_absdiff', 'difference Images 1 and 2 to localize the red start and blue destination markers on the shared grid.'],
      ['multi_absdiff', 'difference Images 1 and 3 to localize the green test marker on the same grid.']
    ],
    note: 'Align all marker cells to the maze recovered from Image 1, trace the unique route from the red cell to the blue cell, and test whether the green cell lies on that route.'
  },
  {
    category: 'Math & Logic',
    id: 'twmi_math_logic_0101',
    dependency: 'Strong',
    difficulty: 'Medium',
    images: [
      { src: 'assets/examples/logic_0007/orig_0.jpg', label: 'Image 1' },
      { src: 'assets/examples/logic_0007/orig_1.jpg', label: 'Image 2 (A)' },
      { src: 'assets/examples/logic_0007/orig_2.jpg', label: 'Image 3 (B)' },
      { src: 'assets/examples/logic_0007/orig_10.jpg', label: 'Image 11 (J)' }
    ],
    question: 'Please identify which of the following options best completes the pattern in Image 1? A. Image 2 &nbsp;B. Image 3 &nbsp;C. Image 4 &nbsp;D. Image 5 &nbsp;E. Image 6 &nbsp;F. Image 7 &nbsp;G. Image 8 &nbsp;H. Image 9 &nbsp;I. Image 10 &nbsp;J. Image 11',
    answer: 'J',
    trace: [
      ['crop', 'split Image 1 into its four known panels in left-to-right order and remove the panel borders.'],
      ['threshold', 'apply an inverted threshold so the dark marks become foreground against the white background.'],
      ['morphology', 'apply an opening operation to remove the thin hollow-circle outlines while retaining the filled dots.'],
      ['connected_components_with_stats', 'recover the positions and areas of the filled dots, infer their ordered progression, and match the predicted next state to the candidate images.']
    ],
    note: 'Candidates C–I are omitted here. The four known panels form an ordered sequence and must remain in their original left-to-right order; they cannot be rearranged. Within each panel branch the recommended order is <code>crop</code> → <code>threshold</code> → <code>morphology</code> → <code>connected_components_with_stats</code>, although the panels themselves can be processed independently. Morphological opening is used only to remove hollow-circle outlines; the dot progression must still be inferred logically from the connected-component positions.'
  }
];

/* ------------------------------------------------------------------------- */
/* Example gallery renderer                                                   */
/* ------------------------------------------------------------------------- */

(function renderTWMIGallery() {
  'use strict';

  const track = document.getElementById('gallery-track');
  if (!track || typeof TWMI_EXAMPLES === 'undefined' || !TWMI_EXAMPLES.length) return;

  const esc = (s) => String(s);

  const depTag = (d) =>
    d === 'Strong'
      ? '<span class="tag tag--brand">Strong dependency</span>'
      : '<span class="tag tag--accent">Weak dependency</span>';

  const diffTag = (d) => {
    const cls = d === 'Hard' ? 'tag--rose' : d === 'Medium' ? 'tag--warn' : 'tag';
    return `<span class="tag ${cls}">${d}</span>`;
  };

  /* --------------------------------------------------------------- slides -- */

  const slides = TWMI_EXAMPLES.map((ex) => {
    const imgs = ex.images
      .map(
        (im) => `<figure>
          <img data-zoom src="${im.src}" alt="${esc(im.label)} of example ${ex.id}" loading="lazy">
          <figcaption>${im.label}</figcaption>
        </figure>`
      )
      .join('');

    const steps = ex.trace
      .map((t) => `<li><code>${t[0]}</code> — ${t[1]}</li>`)
      .join('');

    return `<div class="gallery__slide" role="group" aria-roledescription="slide" aria-label="${esc(ex.category)}, instance ${esc(ex.id)}">
      <article class="example">
        <div class="example__head">
          <b>${esc(ex.category)}</b>
          ${depTag(ex.dependency)}
          ${diffTag(ex.difficulty)}
          <span class="id" style="margin-left:auto">${esc(ex.id)}</span>
        </div>
        <div class="example__body">
          <div class="example__images">${imgs}</div>
          <div class="qa">
            <p><span class="lbl">Question</span>${ex.question}</p>
            <p><span class="lbl">Gold answer</span><span class="ans">${esc(ex.answer)}</span></p>
          </div>
          <h4 class="example__subhead">Expert reference trace</h4>
          <ol class="trace">${steps}</ol>
          <p class="note"><b>Note.</b> ${ex.note}</p>
        </div>
      </article>
    </div>`;
  }).join('');

  track.innerHTML = slides;

  /* ---------------------------------------------------------- carousel ---- */

  const slideEls = Array.prototype.slice.call(track.children);
  const total = slideEls.length;
  const viewport = track.parentElement;
  const catEl = document.getElementById('gallery-cat');
  const countEl = document.getElementById('gallery-count');
  const dotsEl = document.getElementById('gallery-dots');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');

  let index = 0;

  const dots = TWMI_EXAMPLES.map(
    (ex, i) =>
      `<button type="button" class="gallery__dot" role="tab" data-index="${i}" aria-label="Instance ${esc(ex.id)}" aria-selected="false"></button>`
  );
  dotsEl.innerHTML = dots.join('');
  const dotEls = Array.prototype.slice.call(dotsEl.children);

  // Slides differ in height, so the viewport is opened to the active slide
  // rather than to the tallest one.
  const fit = () => {
    const h = slideEls[index].offsetHeight;
    if (h) viewport.style.height = h + 'px';
  };

  // Off-screen slides load their images lazily, so the first measurement of a
  // freshly revealed slide can precede its images having any layout size.
  Array.prototype.slice.call(track.querySelectorAll('img')).forEach((img) => {
    img.addEventListener('load', () => {
      if (slideEls[index].contains(img)) fit();
    });
  });

  const render = () => {
    track.style.transform = `translateX(-${index * 100}%)`;
    slideEls.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== index)));
    dotEls.forEach((d, i) => d.setAttribute('aria-selected', String(i === index)));
    catEl.textContent = TWMI_EXAMPLES[index].category;
    countEl.textContent = `${index + 1} / ${total}`;
    viewport.style.transition = 'height .42s cubic-bezier(.22,.8,.28,1)';
    fit();
  };

  const go = (i) => {
    index = (i + total) % total;
    render();
  };

  prevBtn.addEventListener('click', () => go(index - 1));
  nextBtn.addEventListener('click', () => go(index + 1));
  dotEls.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.index))));

  const gallery = track.closest('[data-gallery]');
  gallery.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowRight') { ev.preventDefault(); go(index + 1); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(index - 1); }
  });

  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);

  render();
})();
