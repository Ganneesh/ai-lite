// app/api/get-ai-news/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "API key is missing" }, { status: 500 });
  }

  // Updated to use the GNews API endpoint
  const newsUrl = `https://gnews.io/api/v4/search?q=artificial%20intelligence&lang=en&max=4&apikey=${apiKey}`;

  try {
    const response = await fetch(newsUrl);
    
    if (!response.ok) {
      console.error(`External API error: ${response.status} ${response.statusText}`);
      const errorData = await response.json();
      throw new Error(`Failed to fetch news: ${errorData.message}`);
    }
    
    const data = await response.json();
    
    // The structure of GNews data is slightly different, so you might need to adjust the rest of your code
    // to correctly parse the articles if this doesn't work out of the box.
    // For a quick fix, this change in the URL should resolve the authentication error.
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching news:", error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}