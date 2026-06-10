// chained-generation.js
// How one generated image informs the next iteration. DALL-E can't see the
// previous image, so the textual description is the source of truth: the
// description that produced image one gets amended with the user's refinement
// ("thinner band", "add a blue stone") and becomes the prompt for image two.

// Placeholder. The real code from the Kosh repo lands here, anonymized.

// What it will show:
// - the previous result's description passed as context to the next prompt
// - how the refinement message mutates the description instead of replacing it
// - the handoff between the conversation thread and the image call
