import { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import speakeasy from 'speakeasy'
import QRCode from 'qrcode'
import User from '#models/user'
import { registerValidator } from '#validators/register'

type ValidationErrorItem = {
  field: string
  message: string
}

function normalizeErrors(error: unknown): ValidationErrorItem[] {
  const maybeMessages = (error as { messages?: unknown })?.messages
  if (Array.isArray(maybeMessages)) {
    return maybeMessages as ValidationErrorItem[]
  }
  const nested = (maybeMessages as { errors?: unknown })?.errors
  if (Array.isArray(nested)) {
    return nested as ValidationErrorItem[]
  }
  return []
}

function mapErrors(errors: ValidationErrorItem[]) {
  return errors.reduce<Record<string, string>>((acc, item) => {
    acc[item.field] = item.message
    return acc
  }, {})
}


export default class ProfilesController {
 
  async show({ view, auth }: HttpContext) {
    const user = auth.user!
    await user.load('role')
    const urlsCount = await user.related('urls').query().count('* as total')
    
    return view.render('pages/profile', { 
      user, 
      stats: { urlsTotal: urlsCount[0].$extras.total } 
    })
  }

  async setupMfa({ auth, view }: HttpContext) {
    const user = auth.user!
    
    const secret = speakeasy.generateSecret({
      name: `QR-Pro:${user.email}`,
    })

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!)

    return view.render('pages/mfa_setup', { 
      qrCodeUrl, 
      secret: secret.base32 
    })
  }

  async toggleMfa({ auth, response, session }: HttpContext) {
    const user = auth.user!
    user.isMfaEnabled = !user.isMfaEnabled
    await user.save()

    const msg = user.isMfaEnabled ? 'activé' : 'désactivé'
    session.flash('success', `MFA ${msg} avec succès.`)
    return response.redirect().back()
  }

  async update({ request, response, auth, session }: HttpContext) {
    const user = auth.user!
    
    const profileSchema = vine.compile(
      vine.object({
        name: vine.string().minLength(3).maxLength(100),
        email: vine.string().email().unique({ 
          table: 'users', 
          column: 'email', 
          filter: (db) => db.whereNot('id', user.id) 
        }),
      })
    )

    try {
      const data = await request.validateUsing(profileSchema)

      user.merge(data)
      await user.save()

      session.flash('success', 'Profil mis à jour avec succès.')
      return response.redirect().back()
      
    } catch (error) {
      session.flash('error', 'Erreur lors de la mise à jour du profil.')
      return response.redirect().back()
    }
  }



  // Valide le premier code
 /*
  async confirmMfa({ request, response, auth, session }: HttpContext) {
    const { code, secret } = request.only(['code', 'secret'])
    
    const verified = speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: code,
      window: 2
    })

    console.log('Secret utilisé:', secret)
    console.log('Code reçu:', code)
    console.log('Heure serveur:', new Date().toISOString())
    console.log('Résultat de verification:', verified)
    console.log('Window:', 2)
    console.log('======================')


    if (verified) {
      const user = auth.user!
      user.merge({
        mfaSecret: secret,
        isMfaEnabled: true,
      })
      await user.save()
      console.log(user)
      console.log('MFA activé avec succès !')
      session.flash('success', 'MFA activé avec succès !')
      return response.redirect().toRoute('profile.show')
    }

    session.flash('error', 'Code invalide. Réessayez le scan.')
    console.log('Code invalide. Réessayez le scan.')
    return response.redirect().back()
  }
  */



 // Désactiver MFA
 /*
async deactivateMfa({ request, response, auth, session }: HttpContext) {
    const user = auth.user!
    const { code } = request.only(['code'])
  
    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret!,
      encoding: 'base32',
      token: code,
    })
  
    if (verified) {
      user.merge({
        mfaSecret: null,
        isMfaEnabled: false,
      })
      await user.save()
      return response.redirect().toRoute('profile.show')
    }
    return response.redirect().back()
  }
  */

  /*
  async update({ request, response, auth, session }: HttpContext) {
    const user = auth.user!

    
    const profileSchema = vine.compile(
      vine.object({
        fullName: vine.string().minLength(3),
        email: vine.string().email().unique({ 
          table: 'users', 
          column: 'email', 
          filter: (db) => db.whereNot('id', user.id) // Permet de garder son propre email
        }),
      })
    )
    

    try {
      const data = await request.validateUsing(profileSchema)
      user.merge(data)
      await user.save()

      session.flash('success', 'Profil mis à jour avec succès.')
      return response.redirect().back()
    } catch (error) {
      session.flash('errors', error.messages)
      return response.redirect().back()
    }
    
  }
  */
}
