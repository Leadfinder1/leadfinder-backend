import axios from "axios";
const GOOGLE_BASE = "https://places.googleapis.com/v1";
export async function searchPlaces(category: string, city: string) {
  const response = await axios.post(`${GOOGLE_BASE}/places:searchText`, { textQuery: `${category} ${city}` }, {
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": process.env.GOOGLE_API_KEY!,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.googleMapsUri,places.websiteUri,places.nationalPhoneNumber"
    }
  });
  return response.data.places || [];
}
