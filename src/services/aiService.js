import { getResourceUrl } from './resourceService.js';

const mockResponses = {
    rag: {
      title: "Understanding RAG (Retrieval-Augmented Generation)",
      answer: `RAG, or Retrieval-Augmented Generation, is a technique that combines the power of large language models with external knowledge retrieval. Here's how it works:
  
  1. **Retrieval Phase**: When you ask a question, the system first searches through a database of documents to find relevant information.
  
  2. **Augmentation Phase**: The retrieved information is then provided as context to the language model.
  
  3. **Generation Phase**: The language model uses both its training and the retrieved context to generate an accurate, well-informed response.
  
  Think of RAG as giving an AI assistant access to a library - instead of relying only on what it memorized during training, it can look up current, specific information to give you better answers.
  
  **Key Benefits**:
  - More accurate and up-to-date responses
  - Reduced hallucination (making up information)
  - Ability to cite sources
  - Works with proprietary or recent data
  
  RAG is particularly useful for applications like customer support, documentation search, and question-answering systems where accuracy and current information are critical.`,
      keywords: ['rag', 'retrieval', 'augmented', 'generation']
    },
    nlp: {
      title: "Natural Language Processing (NLP)",
      answer: `Natural Language Processing (NLP) is a branch of artificial intelligence that helps computers understand, interpret, and generate human language.
  
  **Core Concepts**:
  
  1. **Tokenization**: Breaking text into smaller units (words, sentences)
  2. **Embeddings**: Converting words into numerical vectors
  3. **Named Entity Recognition**: Identifying people, places, organizations
  4. **Sentiment Analysis**: Understanding emotional tone
  5. **Language Models**: Predicting and generating text
  
  **Applications**:
  - Chatbots and virtual assistants
  - Translation services
  - Text summarization
  - Spam detection
  - Voice recognition
  
  NLP combines linguistics, computer science, and machine learning to bridge the gap between human communication and computer understanding.`,
      keywords: ['nlp', 'natural language', 'processing', 'text', 'language']
    },
    transformer: {
      title: "Transformer Architecture",
      answer: `Transformers are a revolutionary neural network architecture introduced in 2017 that has transformed AI and NLP.
  
  **Key Innovation - Self-Attention**:
  Instead of processing text sequentially, transformers can look at all words simultaneously and understand relationships between them, no matter how far apart they are.
  
  **Architecture Components**:
  
  1. **Encoder**: Processes input and creates representations
  2. **Decoder**: Generates output based on encodings
  3. **Attention Mechanism**: Weights the importance of different words
  4. **Position Encodings**: Maintains word order information
  
  **Why They're Powerful**:
  - Parallel processing (much faster training)
  - Long-range dependencies
  - Scalable to massive datasets
  - Transfer learning capabilities
  
  **Famous Models Using Transformers**:
  - GPT (Generative Pre-trained Transformer)
  - BERT (Bidirectional Encoder Representations)
  - T5 (Text-to-Text Transfer Transformer)
  
  Transformers are the foundation of modern large language models and have enabled breakthrough capabilities in AI.`,
      keywords: ['transformer', 'attention', 'bert', 'gpt', 'architecture']
    },
    vector: {
      title: "Vector Databases",
      answer: `Vector databases are specialized databases designed to store and search high-dimensional vector embeddings efficiently.
  
  **What Are Vector Embeddings?**
  Numerical representations of data (text, images, audio) that capture semantic meaning in a multi-dimensional space.
  
  **How Vector Databases Work**:
  
  1. **Storage**: Store vectors with associated metadata
  2. **Indexing**: Use specialized algorithms (HNSW, IVF) for fast search
  3. **Similarity Search**: Find vectors that are "close" to a query vector
  4. **Distance Metrics**: Cosine similarity, Euclidean distance, etc.
  
  **Popular Vector Databases**:
  - Pinecone
  - Weaviate
  - Milvus
  - Chroma
  - Qdrant
  
  **Use Cases**:
  - Semantic search
  - Recommendation systems
  - RAG applications
  - Image similarity search
  - Duplicate detection
  
  Vector databases are essential for building modern AI applications that need to search through large amounts of unstructured data semantically.`,
      keywords: ['vector', 'database', 'embedding', 'similarity', 'search']
    }
  };
  
  export const generateResponse = async (queryText) => {
    await new Promise(resolve => setTimeout(resolve, 300));
  
    const lowerQuery = queryText.toLowerCase();
  
    for (const [key, response] of Object.entries(mockResponses)) {
      if (response.keywords.some(keyword => lowerQuery.includes(keyword))) {
        return {
          answer: response.answer,
          title: response.title,
          confidence: 0.95
        };
      }
    }
  
    // Default response for unrecognized queries
    return {
      answer: `I understand you're asking about "${queryText}". While I don't have specific information on this exact topic in my current knowledge base, I can help you find relevant learning resources.
  
  The resources below may contain information related to your query. If you need more specific information, try rephrasing your question or asking about related concepts like:
  - RAG (Retrieval-Augmented Generation)
  - Natural Language Processing
  - Transformers and LLMs
  - Vector Databases
  - Machine Learning fundamentals`,
      title: "General Information",
      confidence: 0.6
    };
  };

  export const formatResponse = (aiResponse, resources) => {
    const presentations = resources.filter(r => r.type === 'ppt');
    const videos = resources.filter(r => r.type === 'video');
    const others = resources.filter(r => r.type !== 'ppt' && r.type !== 'video');
  
    return {
      answer: aiResponse.answer,
      title: aiResponse.title,
      confidence: aiResponse.confidence,
      resources: {
        presentations: presentations.slice(0, 3).map(r => ({
          id: r.id,
          title: r.title,
          description: r.description,
          url: getResourceUrl(r),
          thumbnail: r.thumbnail_url,
          pageCount: r.page_count,
          tags: r.tags
        })),
        videos: videos.slice(0, 3).map(r => ({
          id: r.id,
          title: r.title,
          description: r.description,
          url: getResourceUrl(r),
          thumbnail: r.thumbnail_url,
          duration: r.duration_seconds,
          tags: r.tags
        })),
        other: others.slice(0, 2).map(r => ({
          id: r.id,
          title: r.title,
          description: r.description,
          type: r.type,
          url: getResourceUrl(r),
          tags: r.tags
        }))
      },
      metadata: {
        totalResourcesFound: resources.length,
        responseGeneratedAt: new Date().toISOString()
      }
    };
  };
  
  export default {
    generateResponse,
    formatResponse
  };