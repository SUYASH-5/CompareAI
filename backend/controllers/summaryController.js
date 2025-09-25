const Groq = require("groq-sdk");
const Summary = require("../models/Summary");
const { scrapeProduct } = require("../utils/scraper");

const groq = new Groq({
  apiKey: process.env.OPENAI_API_KEY,
});


const createSummary = async (req, res) => {
  try {
    const { input } = req.body;
    if (!input) {
      return res.status(400).json({ error: "No input provided" });
    }

    let productText = input;

    if (isUrl(input)) {
      try {
        productText = await scrapeProduct(input);
      } catch (err) {
        console.error("Scraping failed:", err);
        return res.status(500).json({ error: "Failed to scrape product page" });
      }
    }

    const aiPrompt = `
      Summarize the following product in a structured format with 4 sections:
      1. Price
      2. Key Features
      3. Pros
      4. Cons

      if you find any section data is not present then search anout the product and find its price
      return in json format.

      Text: ${productText}
    `;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: "You are a helpful product summarizer." },
        { role: "user", content: aiPrompt },
      ],
    });

    console.log(completion);
    const summary = completion.choices[0]?.message?.content || "";
    console.log(summary);

    const savedSummary = await Summary.create({
      userId: "68d48629888f8ad4141f5e39",
      rawInput:input,
      aiSummary:summary,
    });

    res.json({
      success: true,
      data: savedSummary,
    });
  } catch (err) {
    console.error("Error in createSummary:", err);
    res.status(500).json({ error: "Failed to generate summary" });
  }
};


const compareSummaries = async (req, res) => {
  try {
    const { ids } = req.body; 
    if (!ids || !Array.isArray(ids) || ids.length < 2) {
      return res
        .status(400)
        .json({ error: "Please provide at least 2 summary IDs." });
    }

    const summaries = await Summary.find({
      _id: { $in: ids },
      userId: req.user.id,
    });

    if (summaries.length < 2) {
      return res
        .status(404)
        .json({ error: "Some summaries not found for this user." });
    }

    const aiPrompt = `
      Compare the following product summaries. For each product, clearly list:
      1. Price
      2. Key Features
      3. Pros
      4. Cons

      Then provide a final recommendation: Which product offers the best value?

      Summaries:
      ${summaries.map((s, i) => `Product ${i + 1}: ${s.summary}`).join("\n\n")}
    `;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: "You are a product comparison assistant." },
        { role: "user", content: aiPrompt },
      ],
    });

    const comparison = completion.choices[0]?.message?.content || "";

    res.json({
      success: true,
      comparison,
    });
  } catch (err) {
    console.error("Error in compareSummaries:", err);
    res.status(500).json({ error: "Failed to compare summaries" });
  }
};

const listSummaries = async (req, res) => {
  try {
    const summaries = await Summary.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, data: summaries });
  } catch (err) {
    console.error("Error in listSummaries:", err);
    res.status(500).json({ error: "Failed to fetch summaries" });
  }
};

const getSummary = async (req, res) => {
  try {
    const summary = await Summary.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!summary) {
      return res.status(404).json({ error: "Summary not found" });
    }

    res.json({ success: true, data: summary });
  } catch (err) {
    console.error("Error in getSummary:", err);
    res.status(500).json({ error: "Failed to fetch summary" });
  }
};


const deleteSummary = async (req, res) => {
  try {
    const deleted = await Summary.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ error: "Summary not found" });
    }

    res.json({ success: true, message: "Summary deleted" });
  } catch (err) {
    console.error("Error in deleteSummary:", err);
    res.status(500).json({ error: "Failed to delete summary" });
  }
};

function isUrl(input) {
  try {
    new URL(input);
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  createSummary,
  compareSummaries,
  listSummaries,
  getSummary,
  deleteSummary,
};
