'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover'
import { FiCalendar, FiDownload, FiChevronDown, FiChevronUp, FiEdit3, FiPlus, FiX, FiClock, FiHash, FiSend, FiTarget, FiTrendingUp, FiZap } from 'react-icons/fi'
import { FaLinkedin, FaInstagram } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { HiOutlineSparkles } from 'react-icons/hi2'

// ─── Constants ───────────────────────────────────────────────────────────────

const MANAGER_AGENT_ID = '699afd3aa21e9c3abb6669a3'

const AGENTS_INFO = [
  { id: '699afd3aa21e9c3abb6669a3', name: 'Content Calendar Manager', purpose: 'Coordinates sub-agents and assembles the weekly calendar' },
  { id: '699afd2709a8b146990501b9', name: 'LinkedIn Content Agent', purpose: 'Professional long-form posts for B2B engagement' },
  { id: '699afd27a21e9c3abb66699d', name: 'Twitter Content Agent', purpose: 'Punchy 280-char posts with trending hashtags' },
  { id: '699afd2892da22a75dd272a5', name: 'Instagram Content Agent', purpose: 'Visual-first storytelling with rich hashtag sets' },
]

const INDUSTRIES = ['SaaS', 'Fashion', 'Healthcare', 'Finance', 'Education', 'Technology', 'E-commerce', 'Real Estate', 'Food & Beverage', 'Travel']
const VOICE_OPTIONS = ['Professional', 'Casual', 'Witty', 'Inspirational', 'Educational']
const GOAL_OPTIONS = ['Awareness', 'Engagement', 'Traffic', 'Lead Gen']
const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// ─── Types ───────────────────────────────────────────────────────────────────

interface PostData {
  caption: string
  hashtags: string[]
  posting_time: string
  character_count: number
}

interface DayEntry {
  day: string
  linkedin: PostData
  twitter: PostData
  instagram: PostData
}

interface CalendarData {
  week_start: string
  calendar: DayEntry[]
}

interface FormData {
  industry: string
  voices: string[]
  topics: string
  goals: string[]
  specialDates: string
}

// ─── Sample Data ─────────────────────────────────────────────────────────────

const SAMPLE_CALENDAR: CalendarData = {
  week_start: '2026-02-23',
  calendar: [
    {
      day: 'Monday',
      linkedin: {
        caption: 'The future of SaaS is not about features -- it is about outcomes.\n\nAfter analyzing 200+ B2B products this quarter, here is what separates the top 1% from the rest:\n\n1. They solve one problem exceptionally well\n2. They measure success by customer outcomes, not usage metrics\n3. They build communities, not just user bases\n\nThe shift from feature-rich to outcome-driven is the biggest opportunity in enterprise software right now.',
        hashtags: ['#SaaS', '#B2B', '#ProductStrategy', '#Leadership'],
        posting_time: '9:00 AM EST',
        character_count: 456,
      },
      twitter: {
        caption: 'Hot take: The best SaaS products do less, not more.\n\nStop chasing feature parity. Start chasing customer outcomes.',
        hashtags: ['#SaaS', '#ProductLed'],
        posting_time: '12:00 PM EST',
        character_count: 128,
      },
      instagram: {
        caption: 'Monday motivation for every founder building something that matters.\n\nThe companies that win are not the ones with the most features. They are the ones that truly understand their customers.\n\nDouble tap if you agree!',
        hashtags: ['#StartupLife', '#SaaS', '#Founder', '#MondayMotivation', '#TechStartup', '#B2BSaaS', '#ProductLed', '#Innovation', '#Entrepreneurship', '#BuildInPublic'],
        posting_time: '6:00 PM EST',
        character_count: 248,
      },
    },
    {
      day: 'Tuesday',
      linkedin: {
        caption: 'We just shipped our biggest update this quarter.\n\nBut the real story is not about the feature -- it is about how we listened.\n\n3 months of customer interviews. 47 user sessions. 1 clear insight: speed matters more than functionality.\n\nSo we made everything 3x faster instead of adding new buttons.\n\nThe result? NPS jumped 22 points in 2 weeks.',
        hashtags: ['#ProductManagement', '#CustomerSuccess', '#SaaS', '#StartupLessons'],
        posting_time: '8:30 AM EST',
        character_count: 412,
      },
      twitter: {
        caption: 'We chose speed over features for our Q1 update.\n\nNPS jumped 22 points in 2 weeks.\n\nLesson: Performance IS a feature.',
        hashtags: ['#Product', '#SaaS'],
        posting_time: '11:00 AM EST',
        character_count: 142,
      },
      instagram: {
        caption: 'Behind the scenes of our biggest product update.\n\nSwipe to see what our users really wanted (hint: it was not more buttons).\n\nWe chose speed. They chose us.',
        hashtags: ['#TechStartup', '#BehindTheScenes', '#ProductUpdate', '#SaaS', '#StartupJourney', '#Innovation', '#TechCommunity', '#BuildInPublic', '#Founders', '#ProductDesign'],
        posting_time: '7:00 PM EST',
        character_count: 196,
      },
    },
    {
      day: 'Wednesday',
      linkedin: {
        caption: 'Unpopular opinion: Your pricing page is your most important marketing asset.\n\nHere is why:\n\n- It is the page with the highest purchase intent\n- It communicates your value proposition more clearly than any landing page\n- It is where trust is built or lost\n\nYet most companies treat it as an afterthought. 3 tips to fix yours today:',
        hashtags: ['#Pricing', '#SaaS', '#Marketing', '#GrowthStrategy'],
        posting_time: '9:00 AM EST',
        character_count: 389,
      },
      twitter: {
        caption: 'Your pricing page is your best marketing asset.\n\nMost companies treat it like an afterthought.\n\nFix this one page and watch conversions climb.',
        hashtags: ['#SaaS', '#Growth'],
        posting_time: '1:00 PM EST',
        character_count: 151,
      },
      instagram: {
        caption: 'Midweek wisdom: Your pricing page deserves as much love as your homepage.\n\nIt is where curiosity turns into commitment. Make it count.',
        hashtags: ['#WednesdayWisdom', '#SaaS', '#PricingStrategy', '#MarketingTips', '#StartupTips', '#B2B', '#ConversionRate', '#GrowthHacking', '#TechBusiness', '#DigitalMarketing'],
        posting_time: '5:30 PM EST',
        character_count: 168,
      },
    },
    {
      day: 'Thursday',
      linkedin: {
        caption: 'I asked 50 SaaS founders: What is the one metric you wish you had tracked from Day 1?\n\nThe top answer was not MRR, churn, or CAC.\n\nIt was Time-to-Value (TTV).\n\nThe faster your users reach their "aha moment," the better everything else gets. Activation drives retention. Retention drives growth.',
        hashtags: ['#SaaSMetrics', '#Startup', '#Growth', '#ProductLed'],
        posting_time: '8:00 AM EST',
        character_count: 367,
      },
      twitter: {
        caption: 'Asked 50 SaaS founders their #1 metric.\n\nNot MRR. Not churn. Not CAC.\n\nTime-to-Value.\n\nGet users to "aha" faster = everything improves.',
        hashtags: ['#SaaS', '#Startups'],
        posting_time: '10:30 AM EST',
        character_count: 156,
      },
      instagram: {
        caption: 'The metric that 50 founders wish they tracked from day one.\n\nSpoiler: It is not the one you think.\n\nTime-to-Value changes everything. How fast do your users reach their breakthrough moment?',
        hashtags: ['#FounderLife', '#SaaS', '#StartupMetrics', '#Growth', '#ProductManagement', '#TechFounder', '#B2BSaaS', '#DataDriven', '#ScaleUp', '#ThursdayThoughts'],
        posting_time: '6:30 PM EST',
        character_count: 218,
      },
    },
    {
      day: 'Friday',
      linkedin: {
        caption: 'Friday reflection: This week I learned that the best teams do not avoid conflict -- they structure it.\n\nWe implemented "decision sprints" where disagreement is required before any major product call.\n\nResult: Better decisions, faster alignment, and a team that feels genuinely heard.',
        hashtags: ['#Leadership', '#TeamCulture', '#SaaS', '#Management'],
        posting_time: '9:30 AM EST',
        character_count: 334,
      },
      twitter: {
        caption: 'Best teams do not avoid conflict.\n\nThey structure it.\n\nWe require disagreement before major decisions. Better outcomes every time.',
        hashtags: ['#Leadership', '#StartupCulture'],
        posting_time: '12:30 PM EST',
        character_count: 139,
      },
      instagram: {
        caption: 'Friday wins: Our team shipped 3 features, had zero meetings over 30 min, and actually left on time.\n\nThe secret? Structured disagreement early in the week means alignment by Friday.',
        hashtags: ['#FridayFeeling', '#TeamWork', '#StartupCulture', '#SaaS', '#TechLife', '#WorkLifeBalance', '#Leadership', '#ProductTeam', '#FridayWins', '#Innovation'],
        posting_time: '4:00 PM EST',
        character_count: 210,
      },
    },
    {
      day: 'Saturday',
      linkedin: {
        caption: 'Weekend read: 5 books that shaped how I think about building SaaS products.\n\n1. Inspired by Marty Cagan\n2. Obviously Awesome by April Dunford\n3. The Mom Test by Rob Fitzpatrick\n4. Crossing the Chasm by Geoffrey Moore\n5. Product-Led Growth by Wes Bush\n\nWhich ones would you add?',
        hashtags: ['#Books', '#SaaS', '#ProductManagement', '#Learning'],
        posting_time: '10:00 AM EST',
        character_count: 346,
      },
      twitter: {
        caption: '5 books every SaaS builder should read:\n\n1. Inspired\n2. Obviously Awesome\n3. The Mom Test\n4. Crossing the Chasm\n5. Product-Led Growth\n\nWhat would you add?',
        hashtags: ['#SaaS', '#Books'],
        posting_time: '11:00 AM EST',
        character_count: 168,
      },
      instagram: {
        caption: 'Weekend reading list for ambitious builders.\n\nThese 5 books changed how we think about product, positioning, and growth.\n\nSave this for your next trip to the bookstore!',
        hashtags: ['#WeekendReading', '#Books', '#SaaS', '#Founder', '#ProductManagement', '#StartupBooks', '#Learning', '#GrowthMindset', '#Entrepreneurship', '#TechBooks'],
        posting_time: '11:00 AM EST',
        character_count: 192,
      },
    },
    {
      day: 'Sunday',
      linkedin: {
        caption: 'Sunday planning ritual:\n\nEvery Sunday evening I spend 20 minutes reviewing our product metrics dashboard.\n\nNot to work -- but to set intention for Monday.\n\nKnowing the numbers cold means I walk into the week ready to make decisions, not gather data.\n\nWhat is your Sunday ritual for the week ahead?',
        hashtags: ['#SundayRoutine', '#SaaS', '#ProductLeadership', '#Productivity'],
        posting_time: '5:00 PM EST',
        character_count: 342,
      },
      twitter: {
        caption: 'Sunday ritual: 20 min reviewing metrics.\n\nNot to work. To set intention.\n\nMonday hits different when you already know the numbers.',
        hashtags: ['#Productivity', '#SaaS'],
        posting_time: '4:00 PM EST',
        character_count: 140,
      },
      instagram: {
        caption: 'Sunday reset.\n\n20 minutes with our metrics. Zero Slack. Full clarity.\n\nThe best way to start Monday is to finish Sunday with intention.\n\nWhat does your Sunday planning look like?',
        hashtags: ['#SundayReset', '#Productivity', '#SaaS', '#FounderLife', '#WeekendVibes', '#Planning', '#Intention', '#TechLife', '#StartupRoutine', '#Mindset'],
        posting_time: '5:00 PM EST',
        character_count: 198,
      },
    },
  ],
}

// ─── ErrorBoundary ───────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getCharCountColor(count: number): string {
  if (count <= 250) return 'text-green-600'
  if (count <= 270) return 'text-yellow-600'
  return 'text-red-600'
}

function getCharCountBg(count: number): string {
  if (count <= 250) return 'bg-green-100 text-green-700'
  if (count <= 270) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
}

function exportToCSV(calendar: DayEntry[]) {
  const rows: string[][] = [['Day', 'Platform', 'Caption', 'Hashtags', 'Posting Time', 'Character Count']]
  for (const day of calendar) {
    const platforms: Array<{ name: string; data: PostData }> = [
      { name: 'LinkedIn', data: day.linkedin },
      { name: 'Twitter/X', data: day.twitter },
      { name: 'Instagram', data: day.instagram },
    ]
    for (const p of platforms) {
      if (p.data) {
        const caption = (p.data.caption ?? '').replace(/"/g, '""')
        const hashtags = Array.isArray(p.data.hashtags) ? p.data.hashtags.join(', ') : ''
        rows.push([
          day.day ?? '',
          p.name,
          `"${caption}"`,
          `"${hashtags}"`,
          p.data.posting_time ?? '',
          String(p.data.character_count ?? 0),
        ])
      }
    }
  }
  const csvContent = rows.map(row => row.join(',')).join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', 'social_media_calendar.csv')
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// ─── Platform Badge Component ────────────────────────────────────────────────

function PlatformBadge({ platform }: { platform: 'linkedin' | 'twitter' | 'instagram' }) {
  if (platform === 'linkedin') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-white" style={{ backgroundColor: '#0A66C2' }}>
        <FaLinkedin className="w-3 h-3" />
        LinkedIn
      </span>
    )
  }
  if (platform === 'twitter') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-white" style={{ backgroundColor: '#000000' }}>
        <FaXTwitter className="w-3 h-3" />
        X / Twitter
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-white" style={{ background: 'linear-gradient(135deg, #833AB4, #FD1D1D, #F77737)' }}>
      <FaInstagram className="w-3 h-3" />
      Instagram
    </span>
  )
}

// ─── Post Card Component ─────────────────────────────────────────────────────

function PostCard({
  platform,
  post,
  onUpdate,
}: {
  platform: 'linkedin' | 'twitter' | 'instagram'
  post: PostData
  onUpdate: (updated: PostData) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editCaption, setEditCaption] = useState(post?.caption ?? '')
  const [addingTag, setAddingTag] = useState(false)
  const [newTag, setNewTag] = useState('')

  const caption = post?.caption ?? ''
  const hashtags = Array.isArray(post?.hashtags) ? post.hashtags : []
  const postingTime = post?.posting_time ?? ''
  const charCount = post?.character_count ?? caption.length

  const truncatedCaption = caption.length > 120 ? caption.slice(0, 120) + '...' : caption
  const isTwitter = platform === 'twitter'

  const handleSaveCaption = () => {
    onUpdate({ ...post, caption: editCaption, character_count: editCaption.length })
    setEditing(false)
  }

  const handleRemoveTag = (idx: number) => {
    const updated = hashtags.filter((_, i) => i !== idx)
    onUpdate({ ...post, hashtags: updated })
  }

  const handleAddTag = () => {
    if (newTag.trim()) {
      const tag = newTag.trim().startsWith('#') ? newTag.trim() : `#${newTag.trim()}`
      onUpdate({ ...post, hashtags: [...hashtags, tag] })
      setNewTag('')
      setAddingTag(false)
    }
  }

  return (
    <div className="rounded-xl border border-border/60 bg-background/50 p-3.5 space-y-2.5 transition-all duration-200 hover:shadow-sm">
      <div className="flex items-center justify-between">
        <PlatformBadge platform={platform} />
        <div className="flex items-center gap-2">
          {isTwitter && (
            <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', getCharCountBg(editing ? editCaption.length : charCount))}>
              {editing ? editCaption.length : charCount}/280
            </span>
          )}
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <FiClock className="w-3 h-3" />
            {postingTime}
          </div>
        </div>
      </div>

      {editing ? (
        <div className="space-y-2">
          <Textarea
            value={editCaption}
            onChange={(e) => setEditCaption(e.target.value)}
            rows={4}
            className="text-sm resize-none bg-background border-border"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSaveCaption} className="h-7 text-xs">Save</Button>
            <Button size="sm" variant="ghost" onClick={() => { setEditing(false); setEditCaption(caption) }} className="h-7 text-xs">Cancel</Button>
          </div>
        </div>
      ) : (
        <div
          className="group cursor-pointer"
          onClick={() => setExpanded(!expanded)}
        >
          <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
            {expanded ? caption : truncatedCaption}
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            {caption.length > 120 && (
              <button className="text-xs text-primary flex items-center gap-0.5 hover:underline">
                {expanded ? <><FiChevronUp className="w-3 h-3" /> Show less</> : <><FiChevronDown className="w-3 h-3" /> Read more</>}
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); setEditing(true); setEditCaption(caption) }}
              className="text-xs text-muted-foreground hover:text-primary flex items-center gap-0.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <FiEdit3 className="w-3 h-3" /> Edit
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {hashtags.map((tag, idx) => (
          <span key={idx} className="inline-flex items-center gap-1 bg-secondary/70 text-secondary-foreground rounded-full px-2 py-0.5 text-xs">
            <FiHash className="w-2.5 h-2.5" />
            {tag.replace(/^#/, '')}
            <button
              onClick={() => handleRemoveTag(idx)}
              className="ml-0.5 hover:text-destructive transition-colors"
            >
              <FiX className="w-2.5 h-2.5" />
            </button>
          </span>
        ))}
        <Popover open={addingTag} onOpenChange={setAddingTag}>
          <PopoverTrigger asChild>
            <button className="inline-flex items-center gap-0.5 text-xs text-muted-foreground hover:text-primary border border-dashed border-border rounded-full px-2 py-0.5 transition-colors">
              <FiPlus className="w-2.5 h-2.5" /> Add
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-3" align="start">
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="hashtag"
                className="h-8 text-sm"
                onKeyDown={(e) => { if (e.key === 'Enter') handleAddTag() }}
              />
              <Button size="sm" onClick={handleAddTag} className="h-8 px-3">
                <FiPlus className="w-3 h-3" />
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}

// ─── Day Card Component ──────────────────────────────────────────────────────

function DayCard({
  entry,
  index,
  onUpdate,
}: {
  entry: DayEntry
  index: number
  onUpdate: (dayIndex: number, platform: 'linkedin' | 'twitter' | 'instagram', post: PostData) => void
}) {
  const [collapsed, setCollapsed] = useState(false)
  const day = entry?.day ?? DAYS_OF_WEEK[index] ?? `Day ${index + 1}`

  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-xl shadow-md overflow-hidden">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary font-semibold text-sm">
            {day.charAt(0)}
          </div>
          <span className="font-semibold text-foreground tracking-tight">{day}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1">
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px]" style={{ backgroundColor: '#0A66C2' }}><FaLinkedin className="w-2.5 h-2.5" /></span>
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px]" style={{ backgroundColor: '#000' }}><FaXTwitter className="w-2.5 h-2.5" /></span>
            <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px]" style={{ background: 'linear-gradient(135deg, #833AB4, #FD1D1D, #F77737)' }}><FaInstagram className="w-2.5 h-2.5" /></span>
          </div>
          {collapsed ? <FiChevronDown className="w-4 h-4 text-muted-foreground" /> : <FiChevronUp className="w-4 h-4 text-muted-foreground" />}
        </div>
      </button>
      {!collapsed && (
        <CardContent className="px-5 pb-4 pt-0 space-y-3">
          <Separator className="mb-1" />
          {entry?.linkedin && (
            <PostCard
              platform="linkedin"
              post={entry.linkedin}
              onUpdate={(updated) => onUpdate(index, 'linkedin', updated)}
            />
          )}
          {entry?.twitter && (
            <PostCard
              platform="twitter"
              post={entry.twitter}
              onUpdate={(updated) => onUpdate(index, 'twitter', updated)}
            />
          )}
          {entry?.instagram && (
            <PostCard
              platform="instagram"
              post={entry.instagram}
              onUpdate={(updated) => onUpdate(index, 'instagram', updated)}
            />
          )}
        </CardContent>
      )}
    </Card>
  )
}

// ─── Loading Skeleton ────────────────────────────────────────────────────────

function CalendarSkeleton() {
  return (
    <div className="space-y-4">
      {DAYS_OF_WEEK.map((day) => (
        <Card key={day} className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-xl shadow-md overflow-hidden">
          <div className="px-5 py-3.5 flex items-center gap-3">
            <Skeleton className="w-8 h-8 rounded-lg" />
            <Skeleton className="h-5 w-24" />
          </div>
          <CardContent className="px-5 pb-4 pt-0 space-y-3">
            <Separator />
            {['linkedin', 'twitter', 'instagram'].map((p) => (
              <div key={p} className="rounded-xl border border-border/60 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="flex gap-1.5">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ─── Empty State ─────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
      <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
        <FiCalendar className="w-10 h-10 text-primary" />
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2 tracking-tight">Your weekly calendar awaits</h3>
      <p className="text-muted-foreground text-sm max-w-sm leading-relaxed">
        Configure your brand details on the left panel and hit Generate to fill your week with platform-optimized social media content.
      </p>
      <div className="flex items-center gap-6 mt-8 text-muted-foreground/70">
        <div className="flex flex-col items-center gap-1.5">
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(10,102,194,0.1)' }}>
            <FaLinkedin className="w-5 h-5" style={{ color: '#0A66C2' }} />
          </div>
          <span className="text-xs">LinkedIn</span>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-muted/60">
            <FaXTwitter className="w-5 h-5 text-foreground/80" />
          </div>
          <span className="text-xs">X / Twitter</span>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(131,58,180,0.1), rgba(253,29,29,0.1), rgba(247,119,55,0.1))' }}>
            <FaInstagram className="w-5 h-5" style={{ color: '#E1306C' }} />
          </div>
          <span className="text-xs">Instagram</span>
        </div>
      </div>
    </div>
  )
}

// ─── Agent Status Panel ──────────────────────────────────────────────────────

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-xl shadow-md">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <FiZap className="w-3 h-3" />
          AI Agents
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        <div className="space-y-1.5">
          {AGENTS_INFO.map((agent) => (
            <div key={agent.id} className="flex items-center gap-2 py-1">
              <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30')} />
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{agent.name}</p>
                <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function Page() {
  const [formData, setFormData] = useState<FormData>({
    industry: '',
    voices: [],
    topics: '',
    goals: [],
    specialDates: '',
  })
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleMode, setSampleMode] = useState(false)
  const [mobileConfigOpen, setMobileConfigOpen] = useState(true)

  const displayCalendar = sampleMode ? SAMPLE_CALENDAR : calendarData
  const hasCalendar = displayCalendar && Array.isArray(displayCalendar?.calendar) && displayCalendar.calendar.length > 0

  const handleVoiceToggle = useCallback((voice: string) => {
    setFormData(prev => ({
      ...prev,
      voices: prev.voices.includes(voice)
        ? prev.voices.filter(v => v !== voice)
        : [...prev.voices, voice],
    }))
  }, [])

  const handleGoalToggle = useCallback((goal: string) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.includes(goal)
        ? prev.goals.filter(g => g !== goal)
        : [...prev.goals, goal],
    }))
  }, [])

  const handleGenerate = async () => {
    if (!formData.industry.trim()) {
      setError('Please select or enter an industry to continue.')
      return
    }
    if (formData.voices.length === 0) {
      setError('Please select at least one brand voice.')
      return
    }

    setLoading(true)
    setError(null)
    setActiveAgentId(MANAGER_AGENT_ID)
    setSampleMode(false)

    const message = `Generate a weekly social media content calendar with the following brand context:
- Industry: ${formData.industry}
- Brand Voice: ${formData.voices.join(', ')}
- Weekly Topics/Themes: ${formData.topics || 'General industry topics'}
- Content Goals: ${formData.goals.length > 0 ? formData.goals.join(', ') : 'Engagement, Awareness'}
- Special Dates/Events: ${formData.specialDates || 'None'}

Please create 7 days of posts (Monday through Sunday) for LinkedIn, Twitter, and Instagram. For each post include: caption, hashtags array, posting_time, and character_count.`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID)

      if (result.success) {
        let parsed: any = result?.response?.result
        if (typeof parsed === 'string') {
          try { parsed = JSON.parse(parsed) } catch (e) { /* noop */ }
        }
        if (!parsed || (!parsed?.calendar && result?.response?.message)) {
          try {
            const msgParsed = JSON.parse(result.response.message ?? '')
            if (msgParsed) parsed = msgParsed
          } catch (e) { /* noop */ }
        }

        const calendar = Array.isArray(parsed?.calendar)
          ? parsed.calendar
          : Array.isArray((parsed as any)?.result?.calendar)
            ? (parsed as any).result.calendar
            : []

        if (calendar.length > 0) {
          setCalendarData({
            week_start: parsed?.week_start ?? parsed?.result?.week_start ?? '',
            calendar,
          })
        } else {
          setError('The agent returned data but no calendar entries were found. Please try again.')
        }
      } else {
        setError(result?.error ?? 'Failed to generate the content calendar. Please try again.')
      }
    } catch (e) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const handleUpdatePost = (dayIndex: number, platform: 'linkedin' | 'twitter' | 'instagram', post: PostData) => {
    if (!displayCalendar) return
    const updatedCalendar = [...displayCalendar.calendar]
    const updatedDay = { ...updatedCalendar[dayIndex] }
    updatedDay[platform] = post
    updatedCalendar[dayIndex] = updatedDay

    if (sampleMode) {
      // In sample mode, apply changes to a copy stored in calendarData
      setCalendarData({ ...displayCalendar, calendar: updatedCalendar })
      setSampleMode(false)
    } else {
      setCalendarData(prev => prev ? { ...prev, calendar: updatedCalendar } : null)
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground" style={{ backgroundImage: 'linear-gradient(135deg, hsl(30,50%,97%) 0%, hsl(20,45%,95%) 35%, hsl(40,40%,96%) 70%, hsl(15,35%,97%) 100%)' }}>
        {/* ─── Header ─────────────────────────────────────────────────── */}
        <header className="sticky top-0 z-30 backdrop-blur-[16px] bg-background/80 border-b border-border/50">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                <HiOutlineSparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-foreground leading-tight">SocialPost AI</h1>
                <p className="text-xs text-muted-foreground leading-tight">AI-powered weekly content planner</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer select-none">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleMode}
                  onCheckedChange={(checked) => setSampleMode(checked)}
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={!hasCalendar}
                onClick={() => {
                  if (hasCalendar && displayCalendar) exportToCSV(displayCalendar.calendar)
                }}
                className="gap-1.5 text-xs"
              >
                <FiDownload className="w-3.5 h-3.5" />
                Export CSV
              </Button>
            </div>
          </div>
        </header>

        {/* ─── Main Content ───────────────────────────────────────────── */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* ─── Left Panel: Brand Configuration ─────────────────── */}
            <aside className="w-full lg:w-[360px] flex-shrink-0 space-y-4">
              {/* Mobile toggle */}
              <button
                className="lg:hidden w-full flex items-center justify-between p-3 rounded-xl bg-card/75 backdrop-blur-[16px] border border-white/[0.18] shadow-sm"
                onClick={() => setMobileConfigOpen(!mobileConfigOpen)}
              >
                <span className="font-medium text-sm">Brand Configuration</span>
                {mobileConfigOpen ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
              </button>

              <div className={cn('space-y-4', !mobileConfigOpen && 'hidden lg:block')}>
                <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-xl shadow-md">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                      <FiTarget className="w-4 h-4 text-primary" />
                      Brand Configuration
                    </CardTitle>
                    <CardDescription className="text-xs">Define your brand to generate tailored content</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    {/* Industry */}
                    <div className="space-y-1.5">
                      <Label htmlFor="industry" className="text-xs font-medium">Industry *</Label>
                      <Input
                        id="industry"
                        placeholder="e.g. SaaS, Fashion, Healthcare"
                        value={formData.industry}
                        onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                        className="h-9 text-sm bg-background/50"
                        list="industry-list"
                      />
                      <datalist id="industry-list">
                        {INDUSTRIES.map(ind => <option key={ind} value={ind} />)}
                      </datalist>
                    </div>

                    {/* Brand Voice */}
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Brand Voice *</Label>
                      <div className="flex flex-wrap gap-1.5">
                        {VOICE_OPTIONS.map(voice => (
                          <button
                            key={voice}
                            onClick={() => handleVoiceToggle(voice)}
                            className={cn(
                              'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border',
                              formData.voices.includes(voice)
                                ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20'
                                : 'bg-background/50 text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                            )}
                          >
                            {voice}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Weekly Topics */}
                    <div className="space-y-1.5">
                      <Label htmlFor="topics" className="text-xs font-medium">Weekly Topics / Themes</Label>
                      <Textarea
                        id="topics"
                        placeholder={"Mon: Industry trends\nTue: Product updates\nWed: Tips & tricks\nThu: Case studies\nFri: Team culture\nSat: Book recs\nSun: Week ahead"}
                        value={formData.topics}
                        onChange={(e) => setFormData(prev => ({ ...prev, topics: e.target.value }))}
                        rows={5}
                        className="text-sm resize-none bg-background/50"
                      />
                      <p className="text-[10px] text-muted-foreground">One theme per line or comma-separated</p>
                    </div>

                    {/* Content Goals */}
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Content Goals</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {GOAL_OPTIONS.map(goal => (
                          <label key={goal} className="flex items-center gap-2 cursor-pointer group">
                            <Checkbox
                              checked={formData.goals.includes(goal)}
                              onCheckedChange={() => handleGoalToggle(goal)}
                            />
                            <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">{goal}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Special Dates */}
                    <div className="space-y-1.5">
                      <Label htmlFor="special" className="text-xs font-medium">Special Dates / Events</Label>
                      <Input
                        id="special"
                        placeholder="e.g. Product launch Feb 25, Webinar Mar 2"
                        value={formData.specialDates}
                        onChange={(e) => setFormData(prev => ({ ...prev, specialDates: e.target.value }))}
                        className="h-9 text-sm bg-background/50"
                      />
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0 pb-5 px-6">
                    <Button
                      onClick={handleGenerate}
                      disabled={loading}
                      className="w-full gap-2 h-10 text-sm font-medium shadow-lg shadow-primary/20"
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Generating...
                        </>
                      ) : (
                        <>
                          <HiOutlineSparkles className="w-4 h-4" />
                          Generate Weekly Plan
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>

                {/* Agent Status */}
                <AgentStatusPanel activeAgentId={activeAgentId} />
              </div>
            </aside>

            {/* ─── Right Panel: Calendar ───────────────────────────── */}
            <main className="flex-1 min-w-0">
              {/* Error message */}
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-2">
                  <FiX className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Error</p>
                    <p className="text-xs mt-0.5 opacity-80">{error}</p>
                  </div>
                  <button onClick={() => setError(null)} className="ml-auto hover:opacity-70">
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Week header */}
              {hasCalendar && displayCalendar?.week_start && (
                <div className="mb-4 flex items-center gap-2">
                  <FiCalendar className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">Week of {displayCalendar.week_start}</span>
                  <Badge variant="secondary" className="text-[10px] ml-1">
                    {displayCalendar.calendar.length} days
                  </Badge>
                  {sampleMode && (
                    <Badge className="text-[10px] ml-1 bg-primary/10 text-primary border-primary/20">
                      Sample Data
                    </Badge>
                  )}
                </div>
              )}

              {/* Calendar content */}
              {loading ? (
                <CalendarSkeleton />
              ) : hasCalendar && displayCalendar ? (
                <ScrollArea className="h-[calc(100vh-160px)]">
                  <div className="space-y-4 pr-2 pb-6">
                    {displayCalendar.calendar.map((entry, idx) => (
                      <DayCard
                        key={entry?.day ?? idx}
                        entry={entry}
                        index={idx}
                        onUpdate={handleUpdatePost}
                      />
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <EmptyState />
              )}

              {/* Stats row */}
              {hasCalendar && displayCalendar && !loading && (
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-xl shadow-sm p-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      <FiSend className="w-3.5 h-3.5 text-primary" />
                      <span className="text-lg font-bold text-foreground">{displayCalendar.calendar.length * 3}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Total Posts</p>
                  </Card>
                  <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-xl shadow-sm p-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      <FiCalendar className="w-3.5 h-3.5 text-primary" />
                      <span className="text-lg font-bold text-foreground">{displayCalendar.calendar.length}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Days Planned</p>
                  </Card>
                  <Card className="backdrop-blur-[16px] bg-card/75 border border-white/[0.18] rounded-xl shadow-sm p-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      <FiTrendingUp className="w-3.5 h-3.5 text-primary" />
                      <span className="text-lg font-bold text-foreground">3</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Platforms</p>
                  </Card>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
