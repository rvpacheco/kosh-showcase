// chained-generation.js
// This file is honest: chained generation never got built.
//
// The plan was that one image informs the next. DALL-E can't see images, so
// the textual description that produced image one would get amended with the
// user's refinement ("thinner band", "add a blue stone") and become the
// prompt for image two. The thread already holds the description, so the
// pieces were there. The code wasn't.
//
// What shipped instead: the flow ends at the first image. The input hides,
// two buttons appear (restart / contact us), and restart is literally
// window.location.reload(). Thread gone, design gone, start over.
//
// If the project comes back, this is the first thing to build.
