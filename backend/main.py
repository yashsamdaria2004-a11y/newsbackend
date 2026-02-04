from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from datetime import datetime, timedelta
import logging
from dotenv import load_dotenv
import time

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configuration
API_KEY = os.getenv('NEWS_API_KEY')
BASE_URL = "https://newsapi.org/v2"
HEADERS = {'X-Api-Key': API_KEY} if API_KEY else {}

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Finance keywords for filtering
FINANCE_KEYWORDS = [
    'stock', 'market', 'finance', 'investment', 'trading', 'economy',
    'business', 'earnings', 'revenue', 'profit', 'investor', 'dividend',
    'IPO', 'merger', 'acquisition', 'equity', 'bond', 'mutual fund',
    'hedge fund', 'banking', 'financial', 'inflation', 'interest rate',
    'GDP', 'recession', 'trading', 'brokerage', 'analyst'
]

def is_finance_related(article):
    """Check if article is finance/stock related"""
    if not article:
        return False
    
    # Combine all text fields for keyword checking
    text_parts = []
    
    if article.get('title'):
        text_parts.append(article['title'].lower())
    if article.get('description'):
        text_parts.append(article['description'].lower())
    if article.get('content'):
        text_parts.append(article['content'].lower())
    
    text = ' '.join(text_parts)
    
    # Check for finance keywords
    for keyword in FINANCE_KEYWORDS:
        if keyword in text:
            return True
    
    # Check source name for finance indicators
    source_name = article.get('source', {}).get('name', '').lower()
    finance_sources = ['bloomberg', 'cnbc', 'reuters', 'financial times', 
                      'wall street', 'marketwatch', 'yahoo finance']
    
    for source in finance_sources:
        if source in source_name:
            return True
    
    return False

def fetch_finance_articles():
    """Fetch finance-related articles from NewsAPI"""
    all_articles = []
    target_count = 50  # We want 50 articles
    
    # Strategy 1: Search with finance keywords
    search_queries = [
        'stock market OR finance OR investment',
        'earnings OR revenue OR profit',
        'economy OR inflation OR interest rates',
        'trading OR brokerage OR investor'
    ]
    
    for query in search_queries:
        if len(all_articles) >= target_count:
            break
            
        try:
            params = {
                'q': query,
                'language': 'en',
                'sortBy': 'publishedAt',
                'pageSize': 50,  # Max per request
                'from': (datetime.utcnow() - timedelta(days=7)).isoformat() + 'Z'
            }
            
            response = requests.get(
                f"{BASE_URL}/everything",
                params=params,
                headers=HEADERS,
                timeout=15
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('status') == 'ok':
                    articles = data.get('articles', [])
                    
                    # Filter for finance articles
                    for article in articles:
                        if is_finance_related(article):
                            all_articles.append(article)
                            
                            if len(all_articles) >= target_count:
                                break
                
                # Respect rate limits
                time.sleep(0.5)
                
        except Exception as e:
            logger.warning(f"Error fetching with query '{query}': {str(e)}")
            continue
    
    # Strategy 2: If still not enough, try business category
    if len(all_articles) < target_count:
        try:
            params = {
                'category': 'business',
                'language': 'en',
                'country': 'us',
                'pageSize': 100
            }
            
            response = requests.get(
                f"{BASE_URL}/top-headlines",
                params=params,
                headers=HEADERS,
                timeout=15
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('status') == 'ok':
                    articles = data.get('articles', [])
                    
                    for article in articles:
                        if is_finance_related(article):
                            all_articles.append(article)
                            
                            if len(all_articles) >= target_count:
                                break
                                
        except Exception as e:
            logger.warning(f"Error fetching business headlines: {str(e)}")
    
    return all_articles[:target_count]  # Return only 50 articles

@app.route('/api/news', methods=['GET'])
def get_news():
    """
    Single endpoint to fetch 50 finance news articles in English
    Query parameters (optional):
    - page: For pagination (default: 1)
    """
    try:
        # Check API key
        if not API_KEY:
            return jsonify({
                'error': 'API key missing',
                'message': 'Set NEWS_API_KEY environment variable'
            }), 500
        
        # Get page for pagination (frontend can use this for infinite scroll)
        page = int(request.args.get('page', 1))
        
        logger.info(f"Fetching finance news - Page: {page}")
        
        # Fetch finance articles
        articles = fetch_finance_articles()
        
        if not articles:
            logger.warning("No finance articles found")
            return jsonify({
                'data': [],
                'meta': {
                    'current_page': page,
                    'total_articles': 0,
                    'has_more': False,
                    'next_page': None,
                    'message': 'No finance articles available'
                }
            })
        
        # Remove duplicates based on URL
        seen_urls = set()
        unique_articles = []
        
        for article in articles:
            url = article.get('url')
            if url and url not in seen_urls:
                seen_urls.add(url)
                unique_articles.append(article)
        
        # For now, always return up to 50 articles
        # Frontend can implement pagination by storing all articles
        total_articles = len(unique_articles)
        
        return jsonify({
            'data': unique_articles,
            'meta': {
                'current_page': page,
                'total_articles': total_articles,
                'has_more': False,  # Since we're fetching all at once
                'next_page': None,
                'fetched_at': datetime.utcnow().isoformat() + 'Z',
                'filtered_for': 'finance/stocks',
                'language': 'english'
            }
        })
        
    except Exception as e:
        logger.error(f"Error in get_news: {str(e)}")
        return jsonify({
            'error': 'Failed to fetch finance news',
            'details': str(e)[:100]  # First 100 chars only
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'finance-news-api',
        'timestamp': datetime.utcnow().isoformat()
    })

if __name__ == '__main__':
    # Validate API key
    if not API_KEY:
        logger.error("=" * 60)
        logger.error("ERROR: NEWS_API_KEY environment variable is not set!")
        logger.error("Get your API key from: https://newsapi.org/register")
        logger.error("Then create a .env file with: NEWS_API_KEY=your_key_here")
        logger.error("=" * 60)
    
    app.run(debug=True, port=5000, host='0.0.0.0')