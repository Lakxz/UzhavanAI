import json
import os
import re
from collections import Counter
from typing import List, Tuple

import numpy as np
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, 'dataset', 'intents.json')
MODEL = None
LABELS = []


def preprocess_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', ' ', text)
    words = [w for w in text.split() if len(w) > 2]
    return ' '.join(words)


def load_dataset() -> List[dict]:
    with open(DATASET_PATH, 'r', encoding='utf-8') as fh:
        data = json.load(fh)
    return data.get('intents', [])


def train_model() -> Tuple[object, List[str]]:
    intents = load_dataset()
    texts = []
    labels = []
    for intent in intents:
        for pattern in intent.get('patterns', []):
            if pattern:
                texts.append(pattern)
                labels.append(intent['tag'])
    if not texts:
        raise RuntimeError('No training data available')
    pipeline = make_pipeline(
        TfidfVectorizer(preprocessor=preprocess_text),
        LogisticRegression(max_iter=2000, solver='liblinear')
    )
    pipeline.fit(texts, labels)
    return pipeline, sorted(set(labels))


def rule_based_response(text: str) -> Tuple[str, str]:
    lowered = text.lower().strip()

    if any(word in lowered for word in ['hi', 'hello', 'hey', 'good morning', 'good evening', 'greetings']):
        return (
            'Hello! I can help with crop recommendations, fertilizer guidance, livestock advice, weather planning, and farm problem-solving. Tell me what you want to know.',
            'greeting'
        )
    if 'thank' in lowered or 'thanks' in lowered:
        return (
            'You are welcome! I am here to support your farming decisions with clear, practical guidance.',
            'thank_you'
        )
    if 'what can you do' in lowered or 'how can you help' in lowered or 'help me' in lowered:
        return (
            'I can help with crop recommendations, soil advice, fertilizer tips, irrigation planning, disease checks, pest control, and market guidance.',
            'basic_help'
        )
    if 'seed vendor' in lowered or 'seed shop' in lowered or 'nearest seed shop' in lowered or 'seed vendor contact' in lowered:
        return (
            'You can contact the seed vendor at +91 99456 77880 at Greenfield Seed Market, Tiruppur. For the nearest shop, your local agriculture office can also guide you.',
            'service_lookup'
        )
    if 'fertilizer shop' in lowered or 'fertilizer dealer' in lowered:
        return (
            'You can visit a nearby agri-input store or fertilizer dealer for crop nutrients. For help locating one, contact the Agriculture Officer at +91 98765 43210.',
            'service_lookup'
        )
    if 'agriculture officer' in lowered or 'agri officer' in lowered:
        return (
            'You can contact the Agriculture Officer at +91 98765 43210, District Office, Coimbatore, from 8:30 AM to 6:00 PM.',
            'service_lookup'
        )
    if 'veterinary' in lowered or 'veterinary doctor' in lowered:
        return (
            'The Veterinary Doctor can be reached at +91 98234 56789 at the Animal Health Center in Madurai, from 9:00 AM to 5:00 PM.',
            'service_lookup'
        )
    if 'farming expert' in lowered or 'agri expert' in lowered or 'agriculture expert' in lowered or 'farming help' in lowered:
        return (
            'For farming expert support, contact the Agriculture Officer at +91 98765 43210 or your local Krishi Vigyan Kendra for crop, soil, and farm planning advice.',
            'service_lookup'
        )
    if 'scheme' in lowered or 'subsidy' in lowered or 'government support' in lowered or 'loan' in lowered:
        return (
            'Farmer support is available through central schemes like PM-KISAN, PMFBY, Kisan Credit Card, Soil Health Card, PM-KUSUM, and e-NAM, while many state governments also offer irrigation, seed, crop insurance, and welfare support for farmers.',
            'government_schemes'
        )

    if 'black soil' in lowered and ('which crop' in lowered or 'what crop' in lowered or 'what crops' in lowered or 'grow' in lowered):
        return ('Black soil is ideal for cotton, groundnut, maize, and sorghum. Cotton and groundnut are especially strong choices under good management.', 'soil_advice')
    if 'red soil' in lowered and ('which crop' in lowered or 'what crop' in lowered or 'what crops' in lowered or 'grow' in lowered):
        return ('Red soil suits millets, groundnut, pulses, sunflower, and some vegetables. Groundnut and millets are dependable options.', 'soil_advice')
    if 'clay soil' in lowered and ('which crop' in lowered or 'what crop' in lowered or 'what crops' in lowered or 'grow' in lowered):
        return ('Clay soil is good for paddy, sugarcane, and some vegetables when drainage is managed well. Paddy is one of the best fits.', 'soil_advice')
    if 'sandy soil' in lowered and ('which crop' in lowered or 'what crop' in lowered or 'what crops' in lowered or 'grow' in lowered):
        return ('Sandy soil works well for groundnut, millets, onion, and certain drought-tolerant vegetables. Groundnut is a practical starter crop.', 'soil_advice')
    if 'best profit' in lowered or 'highest profit' in lowered or 'most profitable' in lowered:
        return ('High-profit crops often depend on your region, but tomato, onion, sugarcane, and high-value vegetables can be strong choices when market access is good.', 'profit_advice')
    if 'rainy season' in lowered or 'monsoon' in lowered:
        return ('During the rainy season, paddy, maize, okra, banana, and pulses grow well. Paddy is a classic option for wet conditions.', 'season_advice')
    if 'less water' in lowered or 'needs less water' in lowered:
        return ('Sorghum, millet, and some drought-tolerant pulses need less water than paddy or sugarcane. Sorghum is a strong low-water option.', 'water_advice')
    if 'grows faster' in lowered or 'fast grow' in lowered or 'faster' in lowered:
        return ('Fast-growing crops include spinach, okra, radish, and green gram. For a quick return, okra or spinach are practical choices.', 'growth_advice')
    if '2 acres' in lowered or 'two acres' in lowered:
        return ('For 2 acres, maize, groundnut, tomato, or onion can work well depending on irrigation and market access. Maize is a simple, balanced first choice.', 'land_advice')
    if '5 acres' in lowered and '1 lakh' in lowered or 'one lakh' in lowered:
        return ('With 5 acres and a budget of around ₹1 lakh, groundnut or maize is a sensible choice because they balance cost, risk, and market demand.', 'budget_advice')
    if 'summer' in lowered and ('suitable' in lowered or 'which crop' in lowered or 'what crop' in lowered):
        return ('For summer, sorghum, millet, cowpea, okra, and watermelon are good options. Sorghum is especially useful in hot and dry areas.', 'season_advice')
    if 'winter' in lowered and ('suitable' in lowered or 'which crop' in lowered or 'what crop' in lowered):
        return ('For winter, wheat, mustard, potato, spinach, and carrots are strong choices. Wheat is a classic winter crop.', 'season_advice')
    if 'tamil nadu' in lowered:
        return ('In Tamil Nadu, paddy, groundnut, banana, pulses, and vegetables perform well depending on rainfall and irrigation. Paddy and groundnut are especially common.', 'regional_advice')
    if 'karnataka' in lowered:
        return ('In Karnataka, ragi, maize, sugarcane, pulses, and vegetables are dependable choices. Ragi and maize fit many regions well.', 'regional_advice')
    if 'high rainfall' in lowered or 'heavy rainfall' in lowered:
        return ('In high rainfall areas, paddy, banana, and some leafy vegetables perform well. Paddy is the most common fit.', 'rainfall_advice')
    if '4 months' in lowered or 'four months' in lowered:
        return ('Crops that can be harvested around 4 months include groundnut, maize, and green gram. Groundnut is a strong option for a balanced harvest window.', 'growth_advice')
    if 'market demand' in lowered or 'high demand' in lowered:
        return ('Tomato, onion, potato, and paddy often have strong market demand. Tomato and onion are especially popular in many markets.', 'market_advice')
    if 'beginners' in lowered or 'beginner' in lowered:
        return ('For beginners, groundnut, maize, and tomato are practical choices because they are easier to manage and widely understood.', 'beginner_advice')
    if 'paddy' in lowered and ('tell me about' in lowered or 'about paddy' in lowered):
        return ('Paddy is a water-loving cereal grown mainly in wetland conditions. It is one of the most important food crops and performs well in clay or loamy soils with good water control.', 'crop_info')
    if 'rice' in lowered and ('grow' in lowered or 'take' in lowered or 'time' in lowered):
        return ('Rice usually takes about 110 to 140 days to mature depending on the variety and climate. Early varieties may finish sooner.', 'crop_info')
    if 'cotton' in lowered and 'water' in lowered:
        return ('Cotton generally needs moderate to low water compared with paddy, often around 500 to 800 mm over the season depending on soil and climate.', 'water_advice')
    if 'maize' in lowered and ('yield' in lowered or 'production' in lowered):
        return ('Maize often yields around 4 to 6 tonnes per hectare under good management, though results vary by variety and soil fertility.', 'crop_info')
    if 'sugarcane' in lowered and ('income' in lowered or 'revenue' in lowered or 'profit' in lowered):
        return ('Sugarcane can bring strong returns, often around ₹1 lakh or more per acre under good management, but income varies by market and input costs.', 'profit_advice')
    if 'tomato' in lowered and ('fertilizer' in lowered or 'fertilizer' in lowered):
        return ('Tomato benefits from balanced NPK fertilizer, compost, and regular feeding. A soil test helps you avoid overuse and improve fruit quality.', 'fertilizer_advice')
    if 'wheat' in lowered and ('season' in lowered or 'best' in lowered):
        return ('Wheat grows best in the winter or Rabi season when temperatures are cool and steady.', 'season_advice')
    if 'onion' in lowered and ('investment' in lowered or 'cost' in lowered):
        return ('Onion farming often needs around ₹25,000 to ₹40,000 per acre for seeds, fertilizers, labor, and irrigation, depending on the region.', 'budget_advice')
    if 'fertilizer' in lowered and ('less' in lowered or 'less fertilizer' in lowered):
        return ('Millets, sorghum, and some dryland crops usually need less fertilizer than paddy or sugarcane. Good soil health and compost can reduce the need for heavy application.', 'fertilizer_advice')
    if 'groundnut' in lowered and ('revenue' in lowered or 'income' in lowered or 'profit' in lowered):
        return ('Groundnut can bring around ₹40,000 to ₹80,000 per acre in many conditions, depending on yield, price, and local costs.', 'profit_advice')
    if 'black soil' in lowered and ('what crops' in lowered or 'which crops' in lowered or 'grow well' in lowered):
        return ('Black soil grows cotton, groundnut, maize, sorghum, and some pulses very well. Cotton and groundnut are especially common choices.', 'soil_advice')
    if 'red soil' in lowered and ('best crop' in lowered or 'best' in lowered):
        return ('The best crop for red soil is often groundnut or millet, depending on rainfall and farming goals. Pulses also do well in many red-soil areas.', 'soil_advice')
    if 'improve soil fertility' in lowered or 'soil fertility' in lowered:
        return ('To improve soil fertility, add compost, use green manure, rotate crops, and avoid overusing chemical fertilizer. Organic matter is especially helpful.', 'soil_health')
    if 'fertilizer improves soil health' in lowered or 'soil health' in lowered and 'fertilizer' in lowered:
        return ('Compost, vermicompost, and biofertilizers are excellent for soil health because they improve structure and microbial activity.', 'soil_health')
    if 'dry' in lowered and 'soil' in lowered:
        return ('If your soil is dry, add mulch, keep the surface covered, and irrigate deeply rather than lightly. Organic matter also helps the soil hold moisture.', 'water_advice')
    if 'test soil quality' in lowered or 'soil quality' in lowered:
        return ('You can test soil quality by sending a sample to a lab for pH, NPK, and organic carbon analysis. A simple jar test can also show soil texture.', 'soil_health')
    if 'best soil for rice' in lowered or 'rice' in lowered and 'soil' in lowered:
        return ('Rice grows best in clay or clay-loam soil because it holds water well and supports paddy cultivation.', 'soil_advice')
    if 'loamy soil' in lowered:
        return ('Loamy soil is a balanced mixture of sand, silt, and clay. It holds water well while still allowing good drainage and root growth.', 'soil_info')
    if 'clay soil' in lowered and ('what is' in lowered or 'describe' in lowered):
        return ('Clay soil has very fine particles and holds water tightly. It can be fertile, but it may need better drainage for some crops.', 'soil_info')
    if 'sandy soil' in lowered and ('which crop' in lowered or 'suitable' in lowered or 'best' in lowered) and 'crop' in lowered:
        return ('Sandy soil is suitable for groundnut, millet, onion, and drought-tolerant vegetables. Groundnut is one of the better options.', 'soil_advice')
    if 'paddy' in lowered and 'water' in lowered:
        return ('Paddy usually needs a lot of water, often around 100 to 150 cm over the season depending on soil and climate.', 'water_advice')
    if 'tomato' in lowered and 'water' in lowered:
        return ('Tomato plants usually need deep watering about 2 to 3 times per week, depending on weather and soil, rather than frequent light watering.', 'water_advice')
    if 'irrigation method' in lowered or 'best irrigation' in lowered:
        return ('Drip irrigation is usually the best method for water saving and precise delivery, especially for vegetables and orchards.', 'water_advice')
    if 'drip irrigation' in lowered:
        return ('Drip irrigation delivers water directly to the root zone, reducing wastage and improving efficiency.', 'water_advice')
    if 'sprinkler irrigation' in lowered:
        return ('Sprinkler irrigation sprays water over the field like rain and is useful for cereals and lawns, but it can lose more water to evaporation.', 'water_advice')
    if 'save water' in lowered or 'water in farming' in lowered:
        return ('You can save water with drip irrigation, mulching, early morning watering, and by avoiding over-irrigation. Soil moisture checks also help.', 'water_advice')
    if 'when should i irrigate' in lowered or 'irrigate my crops' in lowered:
        return ('Irrigate in the early morning when the soil surface starts to dry and the crop shows mild stress. Avoid watering at midday when evaporation is high.', 'water_advice')
    if 'paddy' in lowered and 'fertilizer' in lowered:
        return ('For paddy, a balanced NPK supply with zinc and organic matter often works well. Follow local recommendations and avoid overuse.', 'fertilizer_advice')
    if 'maize' in lowered and 'fertilizer' in lowered:
        return ('For maize, balanced NPK fertilization and organic compost are usually effective. Split the nitrogen dose for better efficiency.', 'fertilizer_advice')
    if 'organic fertilizer' in lowered:
        return ('Organic fertilizer is a plant nutrient source made from natural materials such as compost, manure, or vermicompost. It improves soil structure and microbes.', 'fertilizer_advice')
    if 'npk fertilizer' in lowered:
        return ('NPK fertilizer supplies nitrogen, phosphorus, and potassium, which support leaf growth, root development, and flowering or fruiting.', 'fertilizer_advice')
    if 'how much fertilizer' in lowered or 'apply fertilizer' in lowered:
        return ('The right fertilizer amount depends on soil test results, crop type, and growth stage. A soil test is the best guide before applying large amounts.', 'fertilizer_advice')
    if 'when should i apply fertilizer' in lowered or 'apply fertilizer' in lowered:
        return ('Apply fertilizer when the crop needs it most, usually at sowing and again during active vegetative growth or flowering. Split applications are often better than one heavy dose.', 'fertilizer_advice')
    if 'increases yield' in lowered or 'yield' in lowered and 'fertilizer' in lowered:
        return ('Balanced nutrition, correct timing, and soil testing usually increase yield more than simply adding large amounts of fertilizer.', 'fertilizer_advice')
    if 'compost' in lowered:
        return ('Compost is decomposed organic matter that improves soil texture, moisture retention, and beneficial microbes.', 'fertilizer_advice')
    if 'cow dung' in lowered or 'cowdung' in lowered:
        return ('Yes, cow dung is a good organic fertilizer when properly composted. It improves soil fertility and adds valuable nutrients.', 'fertilizer_advice')
    if 'vegetables' in lowered and 'fertilizer' in lowered:
        return ('Vegetables usually do well with compost plus a balanced NPK fertilizer, especially during early growth and fruiting.', 'fertilizer_advice')

    if 'tomato' in lowered and ('yellow' in lowered or 'leaves' in lowered and 'yellow' in lowered):
        return ('Yellowing tomato leaves can mean nutrient deficiency, overwatering, or a fungal issue. Check spacing, soil moisture, and remove affected leaves while improving nutrition.', 'disease_detection')
    if 'rice' in lowered and ('brown spots' in lowered or 'spots' in lowered):
        return ('Brown spots on rice can come from nutrient stress or fungal disease. Improve balance, remove affected parts, and use preventive fungicide if the outbreak is serious.', 'disease_detection')
    if 'cotton' in lowered and ('curl' in lowered or 'curling' in lowered):
        return ('Curling cotton leaves can be caused by water stress, pests, or nutrient imbalance. Check for insects and adjust irrigation carefully.', 'disease_detection')
    if 'drying suddenly' in lowered or 'drying' in lowered and 'crop' in lowered:
        return ('A crop drying suddenly often points to water stress, root damage, or disease. Check soil moisture, roots, and leaf condition quickly.', 'disease_detection')
    if 'white powder' in lowered or 'powder on the leaves' in lowered:
        return ('White powder on the leaves often suggests powdery mildew. Improve airflow, remove infected leaves, and use a suitable fungicide if needed.', 'disease_detection')
    if 'black spots' in lowered or 'spots on my leaves' in lowered:
        return ('Black spots on leaves are often a fungal problem. Improve ventilation, remove infected foliage, and apply a labeled fungicide if infection is spreading.', 'disease_detection')
    if 'wilting' in lowered:
        return ('Wilting often means the plant is under water stress, has root damage, or is suffering from disease. Check the roots and soil moisture first.', 'disease_detection')
    if 'leaves falling' in lowered or 'falling leaves' in lowered:
        return ('Leaf drop can be caused by heat stress, poor watering, nutrient deficiency, or disease. Review soil moisture and nutrition to narrow it down.', 'disease_detection')
    if 'not growing properly' in lowered or 'not growing' in lowered:
        return ('Poor growth usually points to nutrient issues, compacted soil, or low light. A soil test and careful watering can help identify the cause.', 'disease_detection')
    if 'fungus' in lowered or 'fungal' in lowered:
        return ('Fungal issues are common in humid conditions. Improve air flow, remove diseased leaves, and use a proper fungicide when needed.', 'disease_detection')
    if 'what disease' in lowered or 'which disease' in lowered:
        return ('The disease depends on the symptoms. Yellowing, black spots, powdery white residue, or leaf blight usually point to fungi or nutrient stress, so inspect the leaves closely.', 'disease_detection')
    if 'leaf blight' in lowered:
        return ('Leaf blight is usually managed by removing infected leaves, improving spacing, and applying a labeled fungicide if the infection is spreading.', 'disease_detection')
    if 'prevent plant diseases' in lowered or 'prevent disease' in lowered:
        return ('Prevent plant disease through crop rotation, clean fields, resistant varieties, good spacing, and avoiding excess moisture.', 'disease_prevention')
    if 'control pests' in lowered or 'pest' in lowered and 'control' in lowered:
        return ('Control pests by inspecting plants early, removing infected or damaged parts, using neem-based sprays, and encouraging beneficial insects.', 'pest_control')
    if 'pesticide' in lowered and ('which' in lowered or 'best' in lowered):
        return ('A neem-based or low-toxicity pesticide is a good first step for light infestations. For severe outbreaks, use a labeled product that fits the crop and pest.', 'pest_control')
    if 'get rid of insects' in lowered or 'insects' in lowered:
        return ('For insects, hand-pick large pests, use neem spray, and remove weeds that shelter them. Repeat treatments if needed.', 'pest_control')
    if 'worms' in lowered or 'worm' in lowered:
        return ('Worm damage is often managed by improving soil health, using biological control, and applying a targeted treatment when necessary.', 'pest_control')
    if 'eaten by insects' in lowered or 'being eaten' in lowered:
        return ('If insects are eating the plants, a neem-based spray and regular monitoring usually help. Remove heavily damaged leaves early.', 'pest_control')
    if 'prevent pest' in lowered or 'pest attacks' in lowered:
        return ('Prevent pest attacks with regular scouting, crop rotation, sanitation, and early treatment before populations rise.', 'pest_control')
    if 'organic pesticide' in lowered:
        return ('Organic pesticides such as neem oil, garlic spray, and soap-based sprays are useful for many pests and are safer for beneficial insects when used carefully.', 'pest_control')
    if 'safe pesticide' in lowered or 'pesticide is safe' in lowered:
        return ('A safe pesticide is one that is labeled for your crop and pest, applied at the correct dose, and used with protective gear. Neem-based options are often a gentler first choice.', 'pest_control')

    if 'acre' in lowered or 'acres' in lowered:
        match = re.search(r'(\d+)', lowered)
        if match:
            acres = int(match.group(1))
            return (
                f"For {acres} acres, a planned irrigation and input budget is essential. A practical starting point is to reserve 20-25% of your budget for irrigation and 35-40% for seeds and fertilizers.",
                'budget_planning'
            )
    if 'budget' in lowered or 'investment' in lowered:
        match = re.search(r'₹?([0-9,]+)', lowered)
        if match:
            amount = int(match.group(1).replace(',', ''))
            return (
                f"With a budget of ₹{amount:,}, I would prioritize high-return crops with moderate input risk, such as tomato, groundnut, or maize depending on your region.",
                'budget_planning'
            )
    if 'goat' in lowered:
        return (
            'Goat farming can be profitable with disciplined housing, vaccination, and fodder planning. Start with a small flock and build a feed reserve before scaling.',
            'livestock'
        )
    return None, None


@app.before_request
def initialize_model():
    global MODEL, LABELS
    if MODEL is None:
        MODEL, LABELS = train_model()


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


@app.route('/api/chat', methods=['POST'])
def chat():
    payload = request.get_json(silent=True) or {}
    message = payload.get('message', '').strip()
    if not message:
        return jsonify({'reply': 'Please share a farming question so I can assist you.', 'intent': 'unknown'})

    rule_reply, rule_intent = rule_based_response(message)
    if rule_reply:
        return jsonify({'reply': rule_reply, 'intent': rule_intent})

    pred = MODEL.predict([preprocess_text(message)])[0]
    intents = load_dataset()
    intent_map = {item['tag']: item for item in intents}
    response = intent_map.get(pred, intent_map['unknown'])['responses'][0]
    return jsonify({'reply': response, 'intent': pred})


if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
