# Additional kitten artwork — Miautemáticas 1.3

Generated with the built-in image_gen tool, using the existing kitten atlas as a style reference. No CLI/API fallback was used. All three deliverables retain the generated RGBA pixels and were copied into the app unchanged.

## Atlas contract

The new files are square 1254 × 1254 PNGs with alpha. The generator returned this size instead of the requested 1024 × 1024; the app uses proportional SVG cropping, so each 627 × 627 cell is mapped exactly to its slot. All six original kittens and their 1536 × 1024 atlases remain unchanged.

| Cell | ID | Name | Appearance |
| --- | --- | --- | --- |
| Top left | black | Luna | Solid black, green eyes |
| Top right | white | Copito | Snow-white, blue eyes |
| Bottom left | siamese | Canela | Cream coat, chocolate points, blue eyes |
| Bottom right | tabby | Pipa | Brown/silver stripes, white chin, hazel-green eyes |

Files: `web/art/cats-extra-idle.png`, `web/art/cats-extra-blink.png`, `web/art/cats-extra-happy.png`.

The blink state is composited only around the eyelids with a feathered SVG mask, preserving the idle body and fur. The celebration state has exactly three paws on the ground and one front paw lifted.

## Neutral atlas prompt

Use case: stylized-concept.
Asset type: transparent game-character sprite atlas for the Android children's math app Miautemáticas.
Input image 1 is STYLE AND POSE REFERENCE ONLY: its six existing kittens show the required plush stylized 3D quality, face proportions, soft realistic fur, enormous glossy expressive eyes, pink tiny nose and sweet little smile. Create FOUR NEW kittens in precisely the same visual family, replacing the reference subjects.
Output a square 1024 x 1024 transparent PNG atlas, EXACT 2 columns x 2 rows of equal 512 x 512 cells. No visible grid or borders. Each kitten is fully isolated on true alpha, entirely inside its own cell with about 14 pixels of transparent margin. The four subjects must not overlap. No labels or text.
Fixed order:
TOP LEFT: Luna, a solid jet-black fluffy kitten with bright emerald-green eyes; its entire coat and paws are black, no white muzzle or chest, clearly distinct from a tuxedo cat.
TOP RIGHT: Copito, a snow-white fluffy kitten with clear sky-blue eyes; cool clean white coat, no cream patches.
BOTTOM LEFT: Canela, a cream Siamese kitten with chocolate-brown points on face, ears, paws and tail and bright blue eyes.
BOTTOM RIGHT: Pipa, a warm brown/silver tabby kitten with well-defined dark tabby stripes, green-hazel eyes and a small white chin; distinguish it clearly from the plain blue-gray reference kitten.
Every kitten is front-facing, sitting in the SAME neutral pose as the reference: large rounded head, upright little ears, compact plump body, exactly FOUR anatomically sensible paws resting on the ground, two front paws together in the center and two hind paws outside, one fluffy tail curling upright on the viewer's right. Eyes OPEN, friendly closed-mouth smile. Same scale, angle, fur polish, warm soft studio illumination and tiny rosy cheek blush as reference. Keep face placement closely consistent: within each 512px tile eye centers roughly x160 and x340 at y195, ears near top edge and paws near y490.
Preserve truly transparent background and soft fur alpha edges. No colored backdrop, checkerboard, floor plane, vignette, extra animals, objects, accessories, collars, crowns, princess motifs, text, watermarks or extra limbs.

## Blink edit prompt

Use case: precise-object-edit. Asset type: transparent game sprite animation atlas.
Edit the attached FOUR-kitten 2 x 2 atlas in place. CHANGE ONLY THE EYES: all four kittens now gently close both eyes for a blink, using sweet shallow closed eyelid curves. Preserve all original pixels outside the immediate eye/eyelid region as closely as possible.
Preserve the exact FOUR identities, colors, fur, silhouettes, head size and placement, ears, mouths, cheek blush, sitting pose, FOUR ground paws, tails, soft light, transparency, and 2 x 2 cell positions. Fixed subjects: top-left solid black with green eyes; top-right white with blue eyes; bottom-left cream/chocolate Siamese; bottom-right striped brown/silver tabby. Do not recolor anything or change the mouth into a grin.
Keep canvas square and identical framing and proportions to the input atlas, with equal 2 x 2 cells. TRUE TRANSPARENT alpha background including gaps between sprites; no backdrop, floor, rectangles, grids, text, borders, extra objects, extra cats, or limbs. This is the blink frame of existing characters, not a redraw or new composition.

## Celebration edit prompt

Use case: precise-object-edit. Asset type: transparent game-character celebration sprite atlas.
Edit the attached FOUR-kitten 2 x 2 atlas. Preserve their exact identities, fur colors, face proportions, scale, cell positions, tails, material and soft lighting. Change each expression to an extremely cute happy smile, eyes closed into upward smiling arcs, a tiny open smiling mouth with a pink tongue, and one front paw lifted to wave with soft pink paw pads visible. Match the plush stylized 3D quality of the input.
ANATOMY REQUIREMENT: each kitten has exactly FOUR paws TOTAL: THREE on the ground plus ONE lifted. Move the FRONT PAW ON THE VIEWER'S LEFT upward; remove that same paw from its original central-left ground position. The remaining ground paws are one central front paw and two outer hind paws. Do NOT add an extra fifth paw. One tail only, curled on viewer's right.
Fixed positions: top-left Luna, solid black coat with NO white patches; top-right Copito, pure snow-white; bottom-left Canela, cream Siamese with chocolate points and chocolate front paws; bottom-right Pipa, brown/silver striped tabby with white chin.
Keep square canvas, exact 2 x 2 equal-cell grid and full bodies inside their own cells. Transparent alpha background with soft fur edges and generous transparent separation; no opaque background, colored backdrop, checkerboard, floor plane, vignette, captions, labels, borders, extra objects, accessories or extra animals.

